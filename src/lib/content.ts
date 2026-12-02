import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { marked } from "marked";

/**
 * Content loader. Every page's words live in content/*.md (or .yaml).
 * A .md file is a YAML settings block between `---` lines, then Markdown.
 * Files are trusted repo content (written by us, reviewed in a PR), never user input.
 */

export type Status = "draft" | "live" | "closed";

export interface ContentFile<T = Record<string, unknown>> {
  data: T & { status?: Status };
  body: string;
  html: string;
}

export interface LoadOptions {
  root?: string;
  showDrafts?: boolean;
}

export const CONTENT_ROOT = path.join(process.cwd(), "content");

/** Drafts show only in local dev with SHOW_DRAFTS=1. Never in a production build. */
export function showDraftsDefault(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.SHOW_DRAFTS === "1";
}

export function isVisible(status: unknown, showDrafts = showDraftsDefault()): boolean {
  if (status === "live") return true;
  return showDrafts;
}

export function splitFrontMatter(raw: string): { meta: string; body: string } {
  const text = raw.replace(/^﻿/, "");
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) return { meta: "", body: text };
  return { meta: match[1], body: match[2] };
}

export function renderMarkdown(md: string): string {
  return marked.parse(md, { async: false, gfm: true }) as string;
}

/** Reads a content file regardless of status. Use loadVisible for anything shown on a page. */
export function readContent<T = Record<string, unknown>>(
  rel: string,
  opts: LoadOptions = {},
): ContentFile<T> {
  const root = opts.root ?? CONTENT_ROOT;
  // Scoped to content/ so the build only traces that folder.
  const full = opts.root ? path.resolve(/*turbopackIgnore: true*/ opts.root, rel) : path.join(process.cwd(), "content", rel);
  if (!full.startsWith(path.resolve(/*turbopackIgnore: true*/ root) + path.sep)) {
    throw new Error(`Content path escapes the content folder: ${rel}`);
  }
  const raw = fs.readFileSync(full, "utf8");
  if (rel.endsWith(".yaml") || rel.endsWith(".yml")) {
    return { data: (parseYaml(raw) ?? {}) as ContentFile<T>["data"], body: "", html: "" };
  }
  const { meta, body } = splitFrontMatter(raw);
  const data = (meta ? parseYaml(meta) : {}) ?? {};
  return { data: data as ContentFile<T>["data"], body, html: renderMarkdown(body) };
}

/** Returns the file only if its status lets it be shown; null otherwise (caller 404s or hides it). */
export function loadVisible<T = Record<string, unknown>>(
  rel: string,
  opts: LoadOptions = {},
): ContentFile<T> | null {
  const file = readContent<T>(rel, opts);
  const showDrafts = opts.showDrafts ?? showDraftsDefault();
  return isVisible(file.data.status, showDrafts) ? file : null;
}

/** Items with `confirmed: false` are claims still waiting on proof. They never render in production. */
export function onlyConfirmed<T extends { confirmed?: boolean }>(
  items: T[] | undefined,
  showDrafts = showDraftsDefault(),
): T[] {
  return (items ?? []).filter((item) => item.confirmed !== false || showDrafts);
}
