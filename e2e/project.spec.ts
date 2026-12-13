import { expect, test } from "@playwright/test";

test("a project page opened directly shows the whole write-up and a tinted orb", async ({ page }) => {
  await page.goto("/projects/sample-one");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sample project one");
  await expect(page.getByText("Sample role: what you personally did on this project.")).toBeVisible();
  await expect(page.getByText("Sample outcome: the measurable result.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "The problem" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Built with" })).toBeVisible();
  await expect(page.getByText("Sample reason this was the right choice.")).toBeVisible();
  await expect(page).toHaveTitle(/Sample project one/);

  await expect(page.locator("[data-orb-mode]")).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => window.__orb?.view)).toBe("project");
  expect(await page.evaluate(() => window.__orb?.tint?.[0])).toBe(1); // #ff6b6b
});

test("an unknown project shows the not-found page and is kept out of search results", async ({ page }) => {
  const response = await page.goto("/projects/does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  const noindex = await page.locator('meta[name="robots"][content*="noindex"]').count();
  expect(response?.status() === 404 || noindex > 0).toBe(true);
});

test("Back to projects returns to the projects on the home page", async ({ page }) => {
  await page.goto("/projects/sample-two");
  await page.getByRole("link", { name: "Back to projects" }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  await expect(page.locator("#projects")).toBeInViewport();
  expect(await page.evaluate(() => window.__orb?.view)).toBe("home");
});
