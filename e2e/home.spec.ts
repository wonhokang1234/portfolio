import { expect, test } from "@playwright/test";

const headings = ["About", "Projects", "Stack", "Experience", "Contact"];

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("all the content is still there to read", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sample Name");
    for (const name of headings) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    await expect(page.locator("[data-project-card]")).toHaveCount(3);
    await expect(page.getByRole("heading", { name: "Sample project one" })).toBeVisible();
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

test("scrolling drives the orb from the hero to the contact section", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-orb-mode]")).toHaveCount(1);
  expect(await page.evaluate(() => window.__orb?.p)).toBe(0);
  // jumping straight to a section gives the same orb as scrolling there
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, document.getElementById("about")!.offsetTop);
  });
  await expect.poll(() => page.evaluate(() => window.__orb?.p ?? -1)).toBeGreaterThan(0.4);
  expect(await page.evaluate(() => window.__orb?.p ?? 9)).toBeLessThan(1.6);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.__orb?.p)).toBe(5);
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
  await page.locator("[data-project-card]").first().click();
  await expect(page).toHaveURL(/\/projects\/sample-one$/);
});

test("no image on the page is broken", async ({ page }) => {
  await page.goto("/");
  const broken = await page.evaluate(() =>
    Array.from(document.images).filter((img) => img.complete && img.naturalWidth === 0).length,
  );
  expect(broken).toBe(0);
});

declare global {
  interface Window {
    __orb?: { p: number };
  }
}
