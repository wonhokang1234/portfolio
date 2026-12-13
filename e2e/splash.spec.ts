import { expect, test } from "@playwright/test";

const splash = "[data-splash]";
const card = '[data-testid="lab-card"]';

test("clicking a project card splashes its colour and navigates", async ({ page }) => {
  await page.goto("/lab");
  await page.locator(card).first().click();
  await expect(page.locator(splash)).toBeVisible();
  await expect(page).toHaveURL(/\/lab\/arrived$/);
  await expect(page.locator(splash)).toBeHidden({ timeout: 2000 });
});

test("a double click still navigates once and clears the splash", async ({ page }) => {
  await page.goto("/lab");
  await page.locator(card).first().dblclick();
  await expect(page).toHaveURL(/\/lab\/arrived$/);
  await expect(page.locator(splash)).toBeHidden({ timeout: 2000 });
  await page.goBack();
  await expect(page).toHaveURL(/\/lab$/);
});

test("going back right after a splash never leaves the overlay up", async ({ page }) => {
  await page.goto("/lab");
  await page.locator(card).first().click();
  await expect(page).toHaveURL(/\/lab\/arrived$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/lab$/);
  await expect(page.locator(splash)).toBeHidden({ timeout: 1500 });
});

test("a modified click opens a new tab without a splash", async ({ page, context }) => {
  await page.goto("/lab");
  const opened = context.waitForEvent("page");
  await page.locator(card).first().click({ modifiers: ["ControlOrMeta"] });
  await opened;
  await expect(page.locator(splash)).toBeHidden();
  await expect(page).toHaveURL(/\/lab$/);
});

test("the keyboard can open a project", async ({ page }) => {
  await page.goto("/lab");
  await page.locator(card).first().focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/lab\/arrived$/);
  await expect(page.locator(splash)).toBeHidden({ timeout: 2000 });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("gets a plain fade and still navigates", async ({ page }) => {
    await page.goto("/lab");
    await page.locator(card).first().click();
    const clip = await page.locator(`${splash} > div`).evaluate((el) => getComputedStyle(el).clipPath);
    expect(clip).toBe("none");
    await expect(page).toHaveURL(/\/lab\/arrived$/);
    await expect(page.locator(splash)).toBeHidden({ timeout: 2000 });
  });
});
