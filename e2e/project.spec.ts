import { expect, test } from "@playwright/test";
import { firstHeading, hexToRgb, projects } from "./content";

const project = projects[0];
test.skip(!project, "no projects yet");

test("a project page opened directly shows the whole write-up and a tinted orb", async ({ page }) => {
  await page.goto(`/projects/${project.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
  await expect(page.getByText(project.role, { exact: true })).toBeVisible();
  await expect(page.getByText(project.outcome, { exact: true })).toBeVisible();
  const heading = firstHeading(project.body);
  if (heading) await expect(page.getByRole("heading", { level: 2, name: heading, exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Built with" })).toBeVisible();
  for (const item of project.stack) {
    await expect(page.getByText(item.name, { exact: true }).first()).toBeVisible();
  }
  await expect(page).toHaveTitle(new RegExp(project.title));

  await expect(page.locator("[data-orb-mode]")).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => window.__orb?.view)).toBe("project");
  expect(await page.evaluate(() => window.__orb?.tint)).toEqual(hexToRgb(project.accent));
});

test("an unknown project shows the not-found page and is kept out of search results", async ({ page }) => {
  const response = await page.goto("/projects/does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  const noindex = await page.locator('meta[name="robots"][content*="noindex"]').count();
  expect(response?.status() === 404 || noindex > 0).toBe(true);
});

test("Back to projects returns to the projects on the home page", async ({ page }) => {
  await page.goto(`/projects/${project.slug}`);
  await page.getByRole("link", { name: "Back to projects" }).click();
  await expect(page).toHaveURL(/\/en#projects$/);
  await expect(page.locator("#projects")).toBeInViewport();
  expect(await page.evaluate(() => window.__orb?.view)).toBe("home");
});
