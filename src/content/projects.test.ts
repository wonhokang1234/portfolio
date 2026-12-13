import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { getFeaturedProjects, getProject, getProjects } from "./projects";

// These tests read fixture files, so they keep passing when the site's own content changes.
const fixtures = path.join(__dirname, "__fixtures__", "projects");

test("projects are loaded in their set order, ignoring other files", () => {
  expect(getProjects("en", fixtures).map((project) => project.slug)).toEqual(["alpha", "beta", "gamma"]);
});

test("only featured projects are returned for the home page", () => {
  expect(getFeaturedProjects("en", fixtures).map((project) => project.slug)).toEqual(["alpha", "beta"]);
});

test("a project is found by its slug, with its write-up and optional cover", () => {
  const project = getProject("en", "alpha", fixtures);
  expect(project?.title).toBe("Alpha");
  expect(project?.cover).toBe("/projects/alpha.png");
  expect(project?.body).toContain("## Fixture heading");
  expect(getProject("en", "beta", fixtures)?.cover).toBeUndefined();
});

test("an unknown slug gives null", () => {
  expect(getProject("en", "nope", fixtures)).toBeNull();
  expect(getProject("en", "../../package", fixtures)).toBeNull();
});

test("an invalid project file fails loudly, naming the file and the field", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "projects-"));
  fs.mkdirSync(path.join(dir, "en"));
  fs.writeFileSync(path.join(dir, "en", "broken.mdx"), '---\ntitle: "Broken"\naccent: "red"\n---\nBody');
  expect(() => getProjects("en", dir)).toThrow(/broken\.mdx is invalid[\s\S]*accent/);
  fs.rmSync(dir, { recursive: true });
});

test("an empty folder gives no projects", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "projects-"));
  fs.mkdirSync(path.join(dir, "ko"));
  expect(getProjects("ko", dir)).toEqual([]);
  expect(getFeaturedProjects("ko", dir)).toEqual([]);
  fs.rmSync(dir, { recursive: true });
});

test("the site's own content folder loads without errors", () => {
  expect(() => getProjects("en")).not.toThrow();
  expect(() => getProjects("ko")).not.toThrow();
});
