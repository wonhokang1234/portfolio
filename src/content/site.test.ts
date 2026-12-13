import { expect, test } from "vitest";
import { findSampleContent, resolveSiteUrl } from "./site";

test("an explicit site address wins", () => {
  expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://wonho.dev", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })).toBe("https://wonho.dev");
});

test("on Vercel the production address is used when none is set", () => {
  expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "portfolio.vercel.app" })).toBe("https://portfolio.vercel.app");
});

test("local development falls back to localhost", () => {
  expect(resolveSiteUrl({})).toBe("http://localhost:3000");
});

const real = { profile: { sample: false }, projects: [{ slug: "a", sample: false }], experienceIsSample: false, stackIsSample: false };

test("fully replaced content has no sample entries", () => {
  expect(findSampleContent(real)).toEqual([]);
});

test("every kind of leftover sample content is named", () => {
  expect(
    findSampleContent({
      profile: { sample: true },
      projects: [{ slug: "a", sample: false }, { slug: "b", sample: true }],
      experienceIsSample: true,
      stackIsSample: true,
    }),
  ).toEqual(["src/content/profile.ts", "content/projects/b.mdx", "src/content/experience.ts", "src/content/stack.ts"]);
});
