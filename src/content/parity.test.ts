import { expect, test } from "vitest";
import { getExperience } from "./experience";
import { getProjects } from "./projects";
import { getStackGroups } from "./stack";
import { STACK_GROUP_ORDER } from "./types";

// The two languages are the same site. These catch a project or entry added to one and forgotten in the other.
const shape = (locale: "en" | "ko") =>
  getProjects(locale).map(({ slug, accent, start, end, featured, order, cover, links, stack }) => ({
    slug,
    accent,
    start,
    end,
    featured,
    order,
    cover,
    links,
    stack: stack.map((item) => `${item.group}:${item.name}`),
  }));

test("both languages have the same projects, colours, dates, order and stack", () => {
  expect(shape("ko")).toEqual(shape("en"));
  expect(shape("en").length).toBeGreaterThan(0);
});

test("both languages have the same experience entries and dates", () => {
  const dates = (locale: "en" | "ko") => getExperience(locale).map(({ kind, start, end }) => ({ kind, start, end }));
  expect(dates("ko")).toEqual(dates("en"));
});

test("each language has every stack area, in the same order", () => {
  for (const locale of ["en", "ko"] as const) {
    expect(getStackGroups(locale).map((group) => group.id)).toEqual(STACK_GROUP_ORDER);
  }
});

test("the site keeps to two project colours", () => {
  expect(new Set(getProjects("en").map((project) => project.accent)).size).toBeLessThanOrEqual(2);
});

test("a write-up is a handful of bullets, not paragraphs", () => {
  for (const locale of ["en", "ko"] as const) {
    for (const project of getProjects(locale)) {
      const lines = project.body.split("\n").filter((line) => line.trim().length > 0);
      expect(lines.every((line) => line.startsWith("- ")), `${locale}/${project.slug}`).toBe(true);
      expect(lines.length, `${locale}/${project.slug}`).toBeLessThanOrEqual(5);
      expect(project.body, `${locale}/${project.slug}`).toContain("**");
    }
  }
});
