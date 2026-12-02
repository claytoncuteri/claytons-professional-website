import fs from "fs";
import path from "path";

// Read-only. The old admin editor that wrote this file is not part of the new site;
// to change a post, edit data/posts.json and redeploy.
const POSTS_FILE = path.join(process.cwd(), "data", "posts.json");

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  published: boolean;
}

export function getPosts(): BlogPost[] {
  try {
    return JSON.parse(fs.readFileSync(POSTS_FILE, "utf-8")) as BlogPost[];
  } catch {
    return [];
  }
}

export function getPublishedPosts(): BlogPost[] {
  return getPosts().filter((p) => p.published);
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return getPosts().find((p) => p.slug === slug);
}
