import { expect, test } from "vitest";
import { getExperience } from "./experience";
import { getProjects } from "./projects";
import { getStackGroups } from "./stack";
import { STACK_GROUP_ORDER } from "./types";

// The two languages are the same site. These catch a project or entry added to one and forgotten in the other.
const shape = (locale: "en" | "ko") =>
  getProjects(locale).map(({ slug, accent, featured, order, cover, links, stack }) => ({
    slug,
    accent,
    featured,
    order,
    cover,
    links,
    stack: stack.map((item) => `${item.group}:${item.name}`),
  }));

test("both languages have the same projects, colours, order and stack", () => {
  expect(shape("ko")).toEqual(shape("en"));
  expect(shape("en").length).toBeGreaterThan(0);
});

test("both languages have the same experience entries and dates", () => {
  const dates = (locale: "en" | "ko") => getExperience(locale).map(({ kind, start, end }) => ({ kind, start, end }));
  expect(dates("ko")).toEqual(dates("en"));
});

test("each language has every stack area, in the orb's order", () => {
  for (const locale of ["en", "ko"] as const) {
    expect(getStackGroups(locale).map((group) => group.id)).toEqual(STACK_GROUP_ORDER);
  }
});
