import { expect, test } from "vitest";
import { projectMetaSchema } from "./types";

const valid = {
  title: "A project",
  summary: "What it does in one line.",
  accent: "#336699",
  start: "2025-08",
  end: null,
  stack: [{ name: "Next.js", group: "frontend" }],
  role: "Solo developer",
  outcome: "Shipped.",
  links: {},
  featured: true,
  order: 1,
  sample: false,
};

test("a project with no cover image and no links is valid", () => {
  expect(projectMetaSchema.safeParse(valid).success).toBe(true);
});

test("the accent must be a #rrggbb colour", () => {
  expect(projectMetaSchema.safeParse({ ...valid, accent: "red" }).success).toBe(false);
});

test("the summary is at most 140 characters", () => {
  expect(projectMetaSchema.safeParse({ ...valid, summary: "x".repeat(140) }).success).toBe(true);
  expect(projectMetaSchema.safeParse({ ...valid, summary: "x".repeat(141) }).success).toBe(false);
});

test("stack items must belong to a known group", () => {
  const stack = [{ name: "Figma", group: "design" }];
  expect(projectMetaSchema.safeParse({ ...valid, stack }).success).toBe(false);
});

test("links must be real URLs", () => {
  expect(projectMetaSchema.safeParse({ ...valid, links: { live: "not a url" } }).success).toBe(false);
});

test("the start is a month, and the end is a month or null while it is still running", () => {
  expect(projectMetaSchema.safeParse({ ...valid, start: "2025" }).success).toBe(false);
  expect(projectMetaSchema.safeParse({ ...valid, end: "2026-01" }).success).toBe(true);
  expect(projectMetaSchema.safeParse({ ...valid, end: "now" }).success).toBe(false);
});
