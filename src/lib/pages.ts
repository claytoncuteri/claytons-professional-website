import { notFound } from "next/navigation";
import { readContent, loadVisible, onlyConfirmed, type ContentFile } from "./content";
import { INDUSTRIES, type Industry } from "./schemas";

/* Typed views of the content files. The shapes mirror the settings blocks in content/. */

export interface Card {
  label: string;
  from: string;
  to: string;
  text: string;
  flag: string;
  approve: string;
  edit: string;
}

export interface HomeData {
  title: string;
  description: string;
  hero_variant: "A" | "B";
  headline_pick: number;
  headline_options: string[];
  hero: {
    eyebrow: string;
    sub: string;
    owner_button: string;
    owner_link: string;
    hiring_text: string;
    hiring_link_text: string;
    hiring_link: string;
  };
  owner_section: { title: string; text: string; steps: string[]; button: string; link: string };
  approval_card: Card;
  numbers: { value: string; label: string }[];
  proof_title: string;
  proof: string[];
  timeline_title: string;
  timeline: { year: string; text: string; confirmed?: boolean }[];
  timeline_photos?: { src: string; alt: string; caption: string }[];
  building_title: string;
  building: { title: string; text: string }[];
  failure: { title: string; text: string };
  linkedin_title: string;
  linkedin_more: string;
  opensource_title: string;
  opensource: { name: string; text: string; link: string }[];
  experience_title: string;
  resume_link_text: string;
  resume_href: string;
  experience: { company: string; role: string; dates: string; points: string[]; tags?: string[] }[];
  education: string;
  contact_title: string;
  contact_text: string;
  contact_links: { label: string; href: string }[];
}

export interface LinkedInPost {
  date: string | Date;
  hook: string;
  text: string;
  url: string;
}

export interface AiHomeData {
  title: string;
  description: string;
  nav_label: string;
  nav_button: string;
  headline: string;
  sub: string;
  form_title: string;
  form_text: string;
  industry_question: string;
  industries: Record<Industry, string>;
  email_label: string;
  email_help: string;
  button: string;
  sending: string;
  fine_print: string;
  error_summary: string;
  server_error: string;
  steps_title: string;
  steps: { title: string; text: string }[];
  example_card: Card;
  whats_next_status: string;
  whats_next: string;
  faq_title: string;
  footer_note: string;
  closed_title: string;
  closed_text: string;
  closed_email: string;
}

export interface Offer {
  name: string;
  headline: string;
  price: number;
  price_note: string;
  cta_text: string;
  guarantee: string;
  cohort_start?: string;
  cohort_end?: string;
  seats?: number;
}

/** Loads a page's file, or 404s if it is a draft (in production). */
export function requirePage<T>(rel: string): ContentFile<T> {
  const file = loadVisible<T>(rel);
  if (!file) notFound();
  return file;
}

export function getHome() {
  const file = requirePage<HomeData>("home.md");
  const data = file.data;
  const options = data.headline_options ?? [];
  const pick = Math.min(Math.max(Number(data.headline_pick) || 1, 1), options.length || 1);
  return { ...data, headline: options[pick - 1] ?? "", timeline: onlyConfirmed(data.timeline) };
}

export const THEMES = ["blue", "navy", "greengold"] as const;
export type Theme = (typeof THEMES)[number];

/** Site-wide colour theme from content/site.yaml. Unknown values fall back to blue. */
export function getTheme(): Theme {
  const { data } = readContent<{ theme?: string }>("site.yaml");
  return (THEMES as readonly string[]).includes(data.theme ?? "") ? (data.theme as Theme) : "blue";
}

export function getLinkedInPosts(limit = 3): LinkedInPost[] {
  const { data } = readContent<{ posts?: LinkedInPost[] }>("linkedin.yaml");
  return (data.posts ?? []).filter((p) => p.url?.startsWith("https://www.linkedin.com/")).slice(0, limit);
}

export function getAiHome() {
  return requirePage<AiHomeData>("ai/home.md").data;
}

export function getBlock<T = Record<string, unknown>>(name: string) {
  return loadVisible<T>(`ai/blocks/${name}.md`);
}

export function getFaq() {
  return loadVisible<{ items: { q: string; a: string }[] }>("ai/faq.md")?.data.items ?? [];
}

export function isLive(rel: string): boolean {
  return loadVisible(rel) !== null;
}

export interface JobCard {
  key: Industry;
  label: string;
  job: string;
  warning?: string;
  text: string;
}

export function getJobCards(): JobCard[] {
  return INDUSTRIES.flatMap((key) => {
    const file = loadVisible<{ label: string; job: string; warning?: string }>(`ai/job-card/${key}.md`);
    if (!file) return [];
    return [{ key, label: file.data.label, job: file.data.job, warning: file.data.warning, text: file.body.trim() }];
  });
}

export function formatPrice(price: number): string {
  // House rule: whole dollars, no cents; no comma under $1000.
  return `$${Math.round(price)}`;
}
