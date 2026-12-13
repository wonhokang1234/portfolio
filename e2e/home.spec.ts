import { expect, test } from "@playwright/test";
import { featured, first, hexToRgb, profile } from "./content";

const headings = ["About", "Projects", "Stack", "Experience", "Contact"];

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("all the content is still there to read", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(profile.name);
    for (const name of headings) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    await expect(page.locator("[data-project-card]")).toHaveCount(featured.length);
    for (const project of featured) {
      await expect(page.getByRole("heading", { level: 3, name: project.title, exact: true })).toBeVisible();
    }
  });
});

test("the page scrolls freely to the very bottom", async ({ page }) => {
  await page.goto("/");
  const max = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  expect(max).toBeGreaterThan(1000);
  for (let i = 0; i < 80; i++) await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(Math.round(max));
});

test("the Projects link in the navigation brings the projects into view", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Projects" }).click();
  await expect(page.locator("#projects")).toBeInViewport();
});

test("scrolling does one thing to the bubble: it shrinks into the margin as the first screen leaves", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-orb-mode]")).toHaveCount(1);
  expect(await page.evaluate(() => window.__orb?.p)).toBe(0);
  // jumping straight to a place gives the same bubble as scrolling there
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, document.getElementById("hero")!.offsetHeight / 2);
  });
  await expect.poll(() => page.evaluate(() => window.__orb?.p ?? -1)).toBeCloseTo(0.5, 1);
  await page.evaluate(() => window.scrollTo(0, document.getElementById("projects")!.offsetTop));
  await expect.poll(() => page.evaluate(() => window.__orb?.p)).toBe(1);
  // and nothing after that
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__orb?.p)).toBe(1);
});

test.describe("on a 360px wide phone", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test("nothing overflows sideways", async ({ page }) => {
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
});

test("clicking a project card opens that project", async ({ page }) => {
  await page.goto("/");
  test.skip(featured.length === 0, "no featured projects");
  // the real card goes through the colour splash on its way to the project
  await page.locator("[data-project-card]").first().click();
  await expect(page.locator("[data-splash]")).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/projects/${first.slug}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(first.title);
  await expect(page.locator("[data-splash]")).toBeHidden({ timeout: 2500 });
});

test("cover images load, and no image on the page is broken", async ({ page }) => {
  await page.goto("/");
  const covers = featured.filter((project) => project.cover).length;
  await expect(page.locator("[data-project-card] img")).toHaveCount(covers);
  for (const img of await page.locator("[data-project-card] img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
  const broken = await page.evaluate(() =>
    Array.from(document.images).filter((img) => img.complete && img.naturalWidth === 0).length,
  );
  expect(broken).toBe(0);
});

test("pointing at a project lends the bubble its colour, and leaving takes it back", async ({ page }) => {
  await page.goto("/");
  test.skip(featured.length === 0, "no featured projects");
  expect(await page.evaluate(() => window.__orb?.wakeColor)).toBeNull();
  const row = page.locator("[data-project-card]").first();
  await row.scrollIntoViewIfNeeded();
  await row.hover();
  expect(await page.evaluate(() => window.__orb?.wakeColor)).toEqual(hexToRgb(first.accent));
  await page.getByRole("heading", { level: 2, name: "Projects" }).hover();
  expect(await page.evaluate(() => window.__orb?.wakeColor)).toBeNull();
});

test("a project is one row: its name, when, and one line", async ({ page }) => {
  await page.goto("/");
  test.skip(featured.length === 0, "no featured projects");
  const row = page.locator("[data-project-card]").first();
  await expect(row.getByRole("heading", { level: 3 })).toHaveText(first.title);
  await expect(row).toContainText(first.summary);
  // no tags, no pictures, no panel behind it
  await expect(row.locator("li, img")).toHaveCount(0);
  expect((await row.boundingBox())!.height).toBeLessThan(140);
});
