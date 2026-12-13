import { expect, test } from "@playwright/test";
import { featured, first, profile } from "./content";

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

test("the orb rests in a project card's hole and takes its drop of colour", async ({ page }) => {
  await page.goto("/");
  test.skip(featured.length === 0, "no featured projects");
  const item = page.locator("li[data-project]").first();
  await expect(item).not.toHaveAttribute("data-absorbed", "");
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    const el = document.querySelector<HTMLElement>("li[data-project]")!;
    const box = el.getBoundingClientRect();
    window.scrollTo(0, window.scrollY + box.top + box.height / 2 - window.innerHeight / 2 + 4);
  });
  await expect(item).toHaveAttribute("data-absorbed", "");
  expect(await page.evaluate(() => window.__orb?.dock === document.querySelector("li[data-project] [data-orb-dock]"))).toBe(true);
  // the page's small marks take the colour on
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue("--tint"))).toBe(first.accent);
  // scrolling back gives the drop back
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(item).not.toHaveAttribute("data-absorbed", "");
  expect(await page.evaluate(() => window.__orb?.dock)).toBeNull();
});

test("cards lean back as they arrive and lie flat in the middle of the screen", async ({ page }) => {
  await page.goto("/");
  test.skip(featured.length === 0, "no featured projects");
  const lean = () =>
    page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("li[data-project]")!).getPropertyValue("--va") || "0"));
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    const el = document.querySelector<HTMLElement>("li[data-project]")!;
    window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - window.innerHeight + 40);
  });
  await expect.poll(lean).toBeGreaterThan(0.8);
  await page.evaluate(() => {
    const box = document.querySelector<HTMLElement>("li[data-project]")!.getBoundingClientRect();
    window.scrollTo(0, window.scrollY + box.top + box.height / 2 - window.innerHeight / 2);
  });
  await expect.poll(lean).toBe(0);
  expect(await page.locator("[data-project-card]").first().evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).isIdentity)).toBe(true);
});
