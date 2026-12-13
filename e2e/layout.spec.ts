import { expect, test } from "@playwright/test";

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
  await expect(page).toHaveTitle(/Sample Name/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Sample Name/);
});
