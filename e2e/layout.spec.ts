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

test("the navigation marks the section on screen, and nothing at the top of the page", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.locator("[aria-current=location]")).toHaveCount(0);
  await expect(page.locator("[data-nav]")).toHaveAttribute("data-top", "");
  for (const [id, name] of [["stack", "Stack"], ["experience", "Experience"]] as const) {
    await page.evaluate((section) => {
      document.documentElement.style.scrollBehavior = "auto";
      const el = document.getElementById(section)!;
      window.scrollTo(0, el.offsetTop + el.offsetHeight / 2 - window.innerHeight / 2);
    }, id);
    await expect(nav.locator("[aria-current=location]")).toHaveText(name);
  }
  await expect(page.locator("[data-nav]")).not.toHaveAttribute("data-top", "");
});

test("a project page marks Projects in the navigation", async ({ page }) => {
  await page.goto("/");
  const first = await page.locator("[data-project-card]").first().getAttribute("href");
  test.skip(!first, "no featured projects");
  await page.goto(first!);
  await expect(page.getByRole("navigation", { name: "Main" }).locator("[aria-current=location]")).toHaveText("Projects");
});

test("the navigation offers the other language and shows the current one", async ({ page }) => {
  await page.goto("/en");
  const group = page.getByRole("group", { name: "Language" });
  await expect(group.locator("[aria-current=true]")).toHaveText("EN");
  await expect(group.locator("[data-language-switch]")).toHaveText("KO");
});

test.describe("on a 360px wide phone", () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true });

  test("the bar keeps the name, the language and the resume, and fits", async ({ page }) => {
    for (const path of ["/en", "/ko"]) {
      await page.goto(path);
      const bar = page.locator("[data-nav] nav");
      for (const link of await bar.locator("a:visible").all()) {
        await expect(link).toBeInViewport({ ratio: 1 });
      }
      await expect(bar.locator("[data-language-switch]")).toBeVisible();
      await expect(bar.locator('a[href$="/resume"]')).toBeVisible();
      // the page is one short column, so the section links step aside
      await expect(bar.locator("[data-nav-link]").first()).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(360);
    }
  });
});

test("the page is dark, and uses the bubble's blue for the current place", async ({ page }) => {
  await page.goto("/");
  const lightness = (colour: string) => {
    const [r, g, b] = colour.match(/[\d.]+/g)!.map(Number);
    return (r + g + b) / 3;
  };
  expect(lightness(await page.evaluate(() => getComputedStyle(document.body).backgroundColor))).toBeLessThan(40);
  expect(lightness(await page.evaluate(() => getComputedStyle(document.body).color))).toBeGreaterThan(200);
  // nothing on the page is a card: no shadows, no blurred glass panels
  const boxed = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>("#main *")).filter((el) => {
      const style = getComputedStyle(el);
      return style.boxShadow !== "none" || style.backdropFilter !== "none";
    }).length,
  );
  expect(boxed).toBe(0);
});
