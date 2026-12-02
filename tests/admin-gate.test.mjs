// Security regression test: a forged `admin_session` cookie must get no admin data.
//
// Runs against the production build: `npm run build && npm test`.
// Set BASE_URL to test an already running server instead of starting one.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PORT = 5055;
const BASE = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const FORGED = { Cookie: "admin_session=forged-by-attacker" };

// Fake contact + unpublished post so we can prove nothing private leaks.
const CANARY = "CANARY-7f3a-not-real-data";
const DATA_DIR = path.join(process.cwd(), "data");
const CONTACTS = path.join(DATA_DIR, "contacts.json");
const POSTS = path.join(DATA_DIR, "posts.json");
const saved = {};
let server;

function backupAndWrite(file, value) {
  saved[file] = fs.existsSync(file) ? fs.readFileSync(file) : null;
  fs.writeFileSync(file, JSON.stringify(value, null, 2));
}

before(async () => {
  backupAndWrite(CONTACTS, [
    { id: "c1", name: CANARY, email: `${CANARY}@example.com`, message: CANARY, createdAt: new Date().toISOString(), read: false },
  ]);
  const posts = fs.existsSync(POSTS) ? JSON.parse(fs.readFileSync(POSTS, "utf-8")) : [];
  backupAndWrite(POSTS, [
    { id: "p-canary", title: CANARY, slug: "canary-draft", excerpt: "", content: CANARY, category: "test", publishedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), published: false },
    ...posts,
  ]);

  if (process.env.BASE_URL) return;
  server = spawn("npx", ["next", "start", "-p", String(PORT), "-H", "127.0.0.1"], { stdio: "ignore" });
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${BASE}/`);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("server did not start");
});

after(() => {
  server?.kill();
  for (const [file, content] of Object.entries(saved)) {
    if (content === null) fs.rmSync(file, { force: true });
    else fs.writeFileSync(file, content);
  }
});

const adminCalls = [
  ["GET", "/api/admin/contacts"],
  ["PATCH", "/api/admin/contacts", { id: "c1" }],
  ["DELETE", "/api/admin/contacts?id=c1"],
  ["GET", "/api/admin/posts"],
  ["POST", "/api/admin/posts", { title: "x", slug: "x", content: "x", category: "x" }],
  ["PATCH", "/api/admin/posts", { id: "p-canary", published: true }],
  ["DELETE", "/api/admin/posts?id=p-canary"],
  ["POST", "/api/admin/auth", { password: "changeme" }],
  ["DELETE", "/api/admin/auth"],
  ["GET", "/admin"],
  ["GET", "/admin/anything"],
];

for (const [method, url, body] of adminCalls) {
  test(`${method} ${url} with a forged admin_session cookie gets 404 and no data`, async () => {
    const res = await fetch(BASE + url, {
      method,
      headers: { ...FORGED, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      redirect: "manual",
    });
    const text = await res.text();
    assert.equal(res.status, 404);
    assert.ok(!text.includes(CANARY), "response leaked private data");
    assert.equal(res.headers.get("set-cookie"), null, "must not issue a session cookie");
  });
}

test("forged-cookie requests changed nothing on disk", () => {
  const contacts = JSON.parse(fs.readFileSync(CONTACTS, "utf-8"));
  assert.equal(contacts.length, 1);
  assert.equal(contacts[0].read, false);
  const posts = JSON.parse(fs.readFileSync(POSTS, "utf-8"));
  const canary = posts.find((p) => p.id === "p-canary");
  assert.ok(canary, "canary post was deleted");
  assert.equal(canary.published, false);
  assert.ok(!posts.some((p) => p.slug === "x"), "a post was created");
});

test("public site still works", async () => {
  for (const url of ["/", "/projects/rag-core", "/api/posts"]) {
    const res = await fetch(BASE + url);
    assert.equal(res.status, 200, url);
    assert.ok(!(await res.text()).includes(CANARY), `${url} leaked the draft`);
  }
});
