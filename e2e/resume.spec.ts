import { expect, test } from "@playwright/test";
import { profile, projects } from "./content";

test("the resume is a plain page with everything on it", async ({ page }) => {
  await page.goto("/resume");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(profile.name);
  for (const name of ["Experience", "Education", "Projects", "Stack"]) {
    await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeVisible();
  }
  for (const project of projects) {
    await expect(page.getByRole("heading", { level: 3, name: project.title, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "Back to site" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(0);
});

test("the orb is hidden on the resume", async ({ page }) => {
  await page.goto("/resume");
  await expect.poll(() => page.evaluate(() => window.__orb?.view)).toBe("hidden");
});

test("printing drops the buttons and uses a white page", async ({ page }) => {
  await page.goto("/resume");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("link", { name: "Back to site" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeHidden();
  await expect(page.locator("[data-orb-mode]")).toBeHidden();
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(background).toBe("rgb(255, 255, 255)");
});
