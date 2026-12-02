import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as signup } from "@/app/api/signup/route";
import { POST as intake } from "@/app/api/intake/route";
import { signupLimiter, intakeLimiter } from "@/lib/limiters";
import { readJobCardToken, REF_COOKIE } from "@/lib/token";

const ORIGIN = "http://localhost:3000";
let ipCounter = 0;

function post(url: string, body: unknown, opts: { origin?: string | null; ip?: string; form?: boolean; cookie?: string } = {}) {
  const headers: Record<string, string> = {
    "content-type": opts.form ? "application/x-www-form-urlencoded" : "application/json",
    "x-forwarded-for": opts.ip ?? `10.0.0.${++ipCounter}`,
  };
  if (opts.origin !== null) headers.origin = opts.origin ?? ORIGIN;
  if (opts.cookie) headers.cookie = opts.cookie;
  const payload = opts.form ? new URLSearchParams(body as Record<string, string>).toString() : JSON.stringify(body);
  return new Request(`${ORIGIN}${url}`, { method: "POST", headers, body: payload });
}

let logs: string[] = [];
beforeEach(() => {
  signupLimiter.reset();
  intakeLimiter.reset();
  logs = [];
  vi.spyOn(console, "info").mockImplementation((...a: unknown[]) => void logs.push(a.join(" ")));
});
afterEach(() => vi.restoreAllMocks());

describe("POST /api/signup", () => {
  it("accepts a valid sign-up, logs a masked stub line and sets the intake cookie", async () => {
    const res = await signup(post("/api/signup", { industry: "property", email: "Dan@Example.com" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, next: "/ai/check-your-email" });
    const cookie = res.headers.get("set-cookie") ?? "";
    expect(cookie).toContain(`${REF_COOKIE}=`);
    expect(cookie.toLowerCase()).toContain("httponly");
    expect(cookie.toLowerCase()).toContain("samesite=lax");
    expect(logs.join("\n")).toContain("d***@example.com");
    expect(logs.join("\n")).not.toContain("dan@example.com");
    const link = logs.find((l) => l.includes("/ai/job-card?t="))!;
    const token = new URL(link.split(" ").pop()!).searchParams.get("t");
    expect(readJobCardToken(token)).toBe("property");
  });

  it("returns fix-it messages for bad input", async () => {
    const res = await signup(post("/api/signup", { industry: "nope", email: "dan@" }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.errors.industry).toMatch(/Pick/);
    expect(data.errors.email).toMatch(/like name@business.com/);
  });

  it("redirects a plain (no-JS) form post to the next page", async () => {
    const res = await signup(post("/api/signup", { industry: "clinic", email: "a@b.co" }, { form: true }));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toMatch(/\/ai\/check-your-email$/);
  });

  it("blocks posts from other sites", async () => {
    const res = await signup(post("/api/signup", { industry: "clinic", email: "a@b.co" }, { origin: "https://evil.example" }));
    expect(res.status).toBe(403);
  });

  it("rate-limits after 5 tries a minute from one address", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++) {
      const res = await signup(post("/api/signup", { industry: "clinic", email: `a${i}@b.co` }, { ip: "9.9.9.9" }));
      statuses.push(res.status);
    }
    expect(statuses.slice(0, 5)).toEqual([200, 200, 200, 200, 200]);
    expect(statuses[5]).toBe(429);
  });

  it("silently drops bots that fill the honeypot", async () => {
    const res = await signup(post("/api/signup", { industry: "agency", email: "bot@b.co", company: "Spam Inc" }));
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toBeNull();
    expect(logs).toHaveLength(0);
  });

  it("rejects oversized and non-JSON bodies", async () => {
    const big = await signup(post("/api/signup", { industry: "agency", email: "a@b.co", company: "x".repeat(5000) }));
    expect(big.status).toBe(400);
    const req = new Request(`${ORIGIN}/api/signup`, { method: "POST", headers: { origin: ORIGIN, "content-type": "text/plain" }, body: "hi" });
    expect((await signup(req)).status).toBe(400);
  });
});

describe("POST /api/intake", () => {
  async function cookieFromSignup() {
    const res = await signup(post("/api/signup", { industry: "insurance", email: "owner@agency.com" }));
    return (res.headers.get("set-cookie") ?? "").split(";")[0];
  }

  it("saves optional answers for the person who just signed up", async () => {
    const cookie = await cookieFromSignup();
    const res = await intake(post("/api/intake", { staff: "5to14", worry: "data" }, { cookie }));
    expect(res.status).toBe(200);
    expect(logs.join("\n")).toContain("sbs-staff-5to14 sbs-worry-data");
  });

  it("refuses answers without a valid sign-up cookie", async () => {
    expect((await intake(post("/api/intake", { staff: "5to14" }))).status).toBe(401);
    expect((await intake(post("/api/intake", { staff: "5to14" }, { cookie: `${REF_COOKIE}=forged.sig` }))).status).toBe(401);
  });

  it("refuses unknown answers", async () => {
    const cookie = await cookieFromSignup();
    expect((await intake(post("/api/intake", { staff: "lots" }, { cookie }))).status).toBe(400);
  });
});

describe("closed mode (no JOB_CARD_SECRET or no CRM yet)", () => {
  afterEach(() => vi.unstubAllEnvs());

  function prodWithout(secret: string) {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("JOB_CARD_SECRET", secret);
    vi.stubEnv("SITE_URL", "");
  }

  it.each([
    ["missing secret", ""],
    ["secret set, GoHighLevel not connected", "int-only-secret-0123456789abcdef0123456789"],
  ])("sign-up answers 'open soon' without erroring or signing anything (%s)", async (_name, secret) => {
    prodWithout(secret);
    const res = await signup(post("/api/signup", { industry: "property", email: "dan@example.com" }));
    expect(res.status).toBe(503);
    const data = await res.json();
    expect(data).toMatchObject({ ok: false, closed: true });
    expect(data.error).toMatch(/^Sign-ups open soon\. Want a heads-up\? Email me at .+@.+\.$/);
    expect(res.headers.get("set-cookie")).toBeNull();
    expect(logs).toHaveLength(0);
  });

  it("a no-JS form post goes back to /ai on claytoncuteri.com when SITE_URL is missing", async () => {
    prodWithout("");
    const res = await signup(post("/api/signup", { industry: "clinic", email: "a@b.co" }, { form: true, origin: "https://claytoncuteri.com" }));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("https://claytoncuteri.com/ai#signup");
  });

  it("works locally with the CRM switched off too", async () => {
    vi.stubEnv("CRM_OFF", "1");
    const res = await signup(post("/api/signup", { industry: "property", email: "dan@example.com" }));
    expect(res.status).toBe(503);
    expect(logs).toHaveLength(0);
  });

  it("intake answers 'open soon' instead of throwing on a missing secret", async () => {
    prodWithout("");
    const res = await intake(post("/api/intake", { staff: "5to14" }, { cookie: `${REF_COOKIE}=forged.sig` }));
    expect(res.status).toBe(503);
    expect((await res.json()).closed).toBe(true);
  });
});
