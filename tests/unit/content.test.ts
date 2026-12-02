import path from "node:path";
import { describe, expect, it } from "vitest";
import { isVisible, loadVisible, onlyConfirmed, readContent, splitFrontMatter } from "@/lib/content";

const root = path.join(__dirname, "../fixtures/content");

describe("content loading", () => {
  it("reads the settings block and renders the Markdown body", () => {
    const f = readContent<{ title: string; price: number }>("live.md", { root });
    expect(f.data.status).toBe("live");
    expect(f.data.title).toBe("Live page");
    expect(f.data.price).toBe(27);
    expect(f.html).toContain("<strong>text</strong>");
  });

  it("handles a file with no settings block", () => {
    const f = readContent("nometa.md", { root });
    expect(f.data).toEqual({});
    expect(f.body).toContain("Just markdown");
  });

  it("reads YAML files", () => {
    const f = readContent<{ posts: { hook: string }[] }>("list.yaml", { root });
    expect(f.data.posts[0].hook).toBe("A");
  });

  it("refuses paths outside the content folder", () => {
    expect(() => readContent("../../package.json", { root })).toThrow(/escapes/);
  });

  it("splits front matter only at the top", () => {
    expect(splitFrontMatter("---\na: 1\n---\nbody\n---\nmore").meta).toBe("a: 1");
  });
});

describe("draft hiding", () => {
  it("hides drafts by default", () => {
    expect(loadVisible("draft.md", { root, showDrafts: false })).toBeNull();
    expect(loadVisible("live.md", { root, showDrafts: false })).not.toBeNull();
  });

  it("shows drafts only when previewing", () => {
    expect(loadVisible("draft.md", { root, showDrafts: true })?.data.title).toBe("Draft page");
  });

  it("treats a missing or unknown status as hidden", () => {
    expect(isVisible(undefined, false)).toBe(false);
    expect(isVisible("closed", false)).toBe(false);
    expect(isVisible("live", false)).toBe(true);
  });

  it("never shows drafts in a production build, even with SHOW_DRAFTS=1", async () => {
    const env = process.env as Record<string, string | undefined>;
    const old = { NODE_ENV: env.NODE_ENV, SHOW_DRAFTS: env.SHOW_DRAFTS };
    env.NODE_ENV = "production";
    env.SHOW_DRAFTS = "1";
    try {
      expect(loadVisible("draft.md", { root })).toBeNull();
    } finally {
      env.NODE_ENV = old.NODE_ENV;
      env.SHOW_DRAFTS = old.SHOW_DRAFTS;
    }
  });

  it("drops unconfirmed claims unless previewing", () => {
    const items = [{ t: "a" }, { t: "b", confirmed: false }, { t: "c", confirmed: true }];
    expect(onlyConfirmed(items, false).map((i) => i.t)).toEqual(["a", "c"]);
    expect(onlyConfirmed(items, true)).toHaveLength(3);
  });
});
