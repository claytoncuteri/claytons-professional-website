import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readContent } from "@/lib/content";
import { INDUSTRIES, INTAKE_OPTIONS } from "@/lib/schemas";

/** Guards on the real content files (acceptance criteria 3 and 5, and house rules). */
const contentDir = path.join(__dirname, "../../content");
function allFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? allFiles(path.join(dir, d.name)) : [path.join(dir, d.name)],
  );
}

describe("homepage facts", () => {
  const raw = fs.readFileSync(path.join(contentDir, "home.md"), "utf8");
  it("says COO and never prints 85%", () => {
    expect(raw).toMatch(/COO|Chief Operating Officer/);
    expect(raw).not.toMatch(/85\s*%/);
  });
  it("has real numbers, never 0+", () => {
    const home = readContent<{ numbers: { value: string }[] }>("home.md");
    for (const n of home.data.numbers) expect(n.value).not.toMatch(/^\$?0/);
  });
  it("states the 2016 AI lines in Clayton's own words", () => {
    const home = readContent<{ timeline: { text: string; confirmed?: boolean }[] }>("home.md");
    const course = home.data.timeline.filter((t) => /robot vision course/i.test(t.text));
    expect(course).toHaveLength(1);
    expect(course[0].text).toMatch(/^Took /);
    const robot = home.data.timeline.filter((t) => /computer-vision targeting robot/i.test(t.text));
    expect(robot).toHaveLength(1);
    // Nothing in the files shows a neural network; keep it out until Clayton confirms.
    for (const t of home.data.timeline) expect(t.text).not.toMatch(/neural/i);
  });
  it("shows only the approved robot photos, and each file exists", () => {
    const home = readContent<{ timeline_photos: { src: string; alt: string }[] }>("home.md");
    expect(home.data.timeline_photos.length).toBeGreaterThan(0);
    for (const ph of home.data.timeline_photos) {
      expect(ph.src).toMatch(/^\/battlebot\/(robot|vision-camera|tracking-target|winner-plaque)\.webp$/);
      expect(ph.alt.length).toBeGreaterThan(10);
      expect(fs.existsSync(path.join(__dirname, "../../public", ph.src))).toBe(true);
    }
  });
  it("offers 3 headlines and picks a valid one", () => {
    const home = readContent<{ headline_pick: number; headline_options: string[] }>("home.md");
    expect(home.data.headline_options).toHaveLength(3);
    expect(home.data.headline_pick).toBeGreaterThanOrEqual(1);
    expect(home.data.headline_pick).toBeLessThanOrEqual(3);
  });
  it("uses a known colour theme", () => {
    const site = readContent<{ theme: string }>("site.yaml");
    expect(["blue", "navy", "greengold"]).toContain(site.data.theme);
  });
});

describe("/ai pages", () => {
  const aiFiles = allFiles(path.join(contentDir, "ai"));
  const banned = /(clayton\.financial|americancongressparty|america\.co|cuteri(for)?congress|travelingtoconsciousness|academyofindigo|kingjesus|amara)/i;
  it("never link to political or other-venture sites", () => {
    for (const f of aiFiles) {
      const urls = fs.readFileSync(f, "utf8").match(/https?:\/\/[^\s)"']+/g) ?? [];
      for (const u of urls) expect(u, `${f}: ${u}`).not.toMatch(banned);
    }
  });
  it("avoid the words the avatar check bans", () => {
    for (const f of aiFiles) {
      const text = fs.readFileSync(f, "utf8");
      expect(text, f).not.toMatch(/jarvis|replace your team|\bMCP\b|worth \$/i);
    }
  });
  it("show whole-dollar prices that sum to 9", () => {
    for (const slug of ["sprint", "challenge", "build"]) {
      const { data } = readContent<{ price: number; status: string }>(`ai/${slug}.md`);
      expect(Number.isInteger(data.price)).toBe(true);
      const sum = String(data.price).split("").reduce((a, d) => a + Number(d), 0);
      expect(sum % 9, slug).toBe(0);
    }
  });
  it("have a job card for every industry and a label for every tap", () => {
    const home = readContent<{ industries: Record<string, string> }>("ai/home.md");
    for (const key of INDUSTRIES) {
      expect(home.data.industries[key]).toBeTruthy();
      expect(fs.existsSync(path.join(contentDir, "ai/job-card", `${key}.md`))).toBe(true);
    }
  });
  it("intake options in content match the server's allowed values", () => {
    const page = readContent<{ questions: { key: keyof typeof INTAKE_OPTIONS; options: Record<string, string> }[] }>(
      "ai/check-your-email.md",
    );
    for (const q of page.data.questions) {
      expect(Object.keys(q.options).sort()).toEqual([...INTAKE_OPTIONS[q.key]].sort());
    }
  });
});
