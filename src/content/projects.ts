import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { projectMetaSchema, type Project } from "./types";

const DIR = path.join(process.cwd(), "content", "projects");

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
 * Every project, in display order. An invalid file fails the build with its
 * name and field. `dir` is only passed by tests.
 */
export function getProjects(dir: string = DIR): Project[] {
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => load(dir, file))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export function getFeaturedProjects(dir: string = DIR): Project[] {
  return getProjects(dir).filter((project) => project.featured);
}

export function getProject(slug: string, dir: string = DIR): Project | null {
  return getProjects(dir).find((project) => project.slug === slug) ?? null;
}
