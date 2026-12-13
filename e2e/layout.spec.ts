import { expect, test } from "@playwright/test";
import { profile } from "./content";

test("the navigation links to every section and the resume", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const name of ["About", "Projects", "Stack", "Experience", "Contact", "Resume"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  }
});

test("keyboard users get a skip link first, with a visible focus ring", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const focused = page.locator(":focus");
  await expect(focused).toHaveText("Skip to content");
  await expect(focused).toBeVisible();
  const outline = await focused.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe("none");
});

test("the page describes itself to search engines and link previews", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(new RegExp(profile.name));
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", new RegExp(profile.name));
});

test("page changes jump to the top instead of gliding there", async ({ page }) => {
  await page.goto("/");
  // Next.js only switches smooth scrolling off during navigation when the page opts in
  await expect(page.locator("html")).toHaveAttribute("data-scroll-behavior", "smooth");
});

test("the skip link jumps past the navigation", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  const where = await page.evaluate(() => ({
    inNav: document.activeElement?.closest("nav") !== null,
    inMain: document.activeElement?.closest("main") !== null,
  }));
  expect(where).toEqual({ inNav: false, inMain: true });
});

test("a glass panel lights up under the pointer", async ({ page }) => {
  await page.goto("/");
  const panel = page.locator("#about .glass").first();
  await panel.scrollIntoViewIfNeeded();
  await panel.hover();
  await expect
    .poll(() => panel.evaluate((el) => parseFloat(getComputedStyle(el, "::before").getPropertyValue("--lit"))))
    .toBeGreaterThan(0.95);
});
