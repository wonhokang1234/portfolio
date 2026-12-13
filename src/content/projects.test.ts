import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { getFeaturedProjects, getProject, getProjects } from "./projects";

// These tests read fixture files, so they keep passing when the site's own content changes.
const fixtures = path.join(__dirname, "__fixtures__", "projects");

test("projects are loaded in their set order, ignoring other files", () => {
  expect(getProjects(fixtures).map((project) => project.slug)).toEqual(["alpha", "beta", "gamma"]);
});

test("only featured projects are returned for the home page", () => {
  expect(getFeaturedProjects(fixtures).map((project) => project.slug)).toEqual(["alpha", "beta"]);
});

test("a project is found by its slug, with its write-up and optional cover", () => {
  const project = getProject("alpha", fixtures);
  expect(project?.title).toBe("Alpha");
  expect(project?.cover).toBe("/projects/alpha.png");
  expect(project?.body).toContain("## Fixture heading");
  expect(getProject("beta", fixtures)?.cover).toBeUndefined();
});

test("an unknown slug gives null", () => {
  expect(getProject("nope", fixtures)).toBeNull();
  expect(getProject("../../package", fixtures)).toBeNull();
});

test("an invalid project file fails loudly, naming the file and the field", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "projects-"));
  fs.writeFileSync(path.join(dir, "broken.mdx"), '---\ntitle: "Broken"\naccent: "red"\n---\nBody');
  expect(() => getProjects(dir)).toThrow(/broken\.mdx is invalid[\s\S]*accent/);
  fs.rmSync(dir, { recursive: true });
});

test("an empty folder gives no projects", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "projects-"));
  expect(getProjects(dir)).toEqual([]);
  expect(getFeaturedProjects(dir)).toEqual([]);
  fs.rmSync(dir, { recursive: true });
});

test("the site's own content folder loads without errors", () => {
  expect(() => getProjects()).not.toThrow();
});
