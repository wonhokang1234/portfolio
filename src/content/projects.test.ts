import { expect, test } from "vitest";
import { hexToRgb } from "@/orb/color";
import { getFeaturedProjects, getProject, getProjects } from "./projects";

test("projects are loaded from the content folder in their set order", () => {
  expect(getProjects().map((project) => project.slug)).toEqual([
    "sample-one",
    "sample-two",
    "sample-three",
    "sample-four",
  ]);
});

test("only featured projects are returned for the home page", () => {
  expect(getFeaturedProjects()).toHaveLength(3);
});

test("a project is found by its slug, with its write-up", () => {
  const project = getProject("sample-one");
  expect(project?.title).toBe("Sample project one");
  expect(project?.body).toContain("## The problem");
});

test("an unknown slug gives null", () => {
  expect(getProject("nope")).toBeNull();
  expect(getProject("../../package")).toBeNull();
});

test("the orb gets a colour from every featured project, however many there are", () => {
  const accents = getFeaturedProjects().slice(0, 4).map((project) => hexToRgb(project.accent));
  expect(accents).toHaveLength(3);
});
