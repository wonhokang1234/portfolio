import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { projectMetaSchema, type Project } from "./types";

import type { Locale } from "@/i18n/locale";

function load(dir: string, file: string): Project {
  const { data, content } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
  const parsed = projectMetaSchema.safeParse(data);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
    throw new Error(`${file} is invalid:\n  ${problems.join("\n  ")}`);
  }
  return { ...parsed.data, slug: file.replace(/\.mdx$/, ""), body: content.trim() };
}

/**
 * Every project in one language, in display order. An invalid file fails the
 * build with its name and field. `root` is only passed by tests.
 */
export function getProjects(locale: Locale, root?: string): Project[] {
  // each language has its own folder holding the same file names
  const dir = root ? path.join(/*turbopackIgnore: true*/ root, locale) : path.join(process.cwd(), "content", "projects", locale);
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => load(dir, file))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export function getFeaturedProjects(locale: Locale, root?: string): Project[] {
  return getProjects(locale, root).filter((project) => project.featured);
}

export function getProject(locale: Locale, slug: string, root?: string): Project | null {
  return getProjects(locale, root).find((project) => project.slug === slug) ?? null;
}
