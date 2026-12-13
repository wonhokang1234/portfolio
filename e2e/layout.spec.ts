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
  // on a wide screen the about text sits on the page itself, so the experience slab is the first lit panel
  const panel = page.locator("#experience .glass").first();
  await panel.scrollIntoViewIfNeeded();
  await panel.hover();
  await expect
    .poll(() => panel.evaluate((el) => parseFloat(getComputedStyle(el, "::before").getPropertyValue("--lit"))))
    .toBeGreaterThan(0.95);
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
  // the bead sits on the marked link
  const bead = page.locator("[data-nav-bead]");
  await expect(bead).toHaveAttribute("data-on", "");
  const edges = await bead.evaluate((el) => [parseFloat(getComputedStyle(el).getPropertyValue("--nav-l")), parseFloat(getComputedStyle(el).getPropertyValue("--nav-r"))]);
  const link = await nav.locator("[aria-current=location]").evaluate((el: HTMLElement) => [el.offsetLeft, el.offsetLeft + el.offsetWidth]);
  await expect.poll(() => bead.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue("--nav-r")))).toBeCloseTo(link[1], 0);
  expect(edges[0]).toBeLessThan(edges[1] + 1);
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

  test("every section link is on screen, in a dock at the bottom", async ({ page }) => {
    for (const path of ["/en", "/ko"]) {
      await page.goto(path);
      const links = page.locator("[data-nav-link]");
      await expect(links).toHaveCount(5);
      for (const link of await links.all()) {
        await expect(link).toBeInViewport({ ratio: 1 });
        const box = (await link.boundingBox())!;
        expect(box.y, path).toBeGreaterThan(370);
      }
    }
  });
});
