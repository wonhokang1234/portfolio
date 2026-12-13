import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";
import { projects } from "./content";

/** The first screen fades in once on load. Checks that read colours or positions wait for that to finish. */
const settled = (page: Page) => page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)).then(() => undefined));

const pages = ["/", ...(projects[0] ? [`/projects/${projects[0].slug}`, `/ko/projects/${projects[0].slug}`] : []), "/resume", "/projects/does-not-exist", "/ko", "/ko/resume"];

for (const path of pages) {
  test(`${path} has no serious accessibility problems`, async ({ page }) => {
    await page.goto(path);
    await page.locator("h1").waitFor();
    await settled(page);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

test("every link and button on the home page can be reached with Tab", async ({ page }) => {
  await page.goto("/");
  const expected = await page.locator(".skip-link, #content a[href], #content button").count();
  const reached = new Set<string>();
  for (let i = 0; i < expected + 5; i++) {
    await page.keyboard.press("Tab");
    const id = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      return `${el.tagName}:${el.getAttribute("href") ?? ""}:${el.textContent?.trim().slice(0, 40)}`;
    });
    if (id) reached.add(id);
  }
  const all = await page
    .locator(".skip-link, #content a[href], #content button")
    .evaluateAll((els) => els.map((el) => `${el.tagName}:${el.getAttribute("href") ?? ""}:${el.textContent?.trim().slice(0, 40)}`));
  expect(all.filter((id) => !reached.has(id))).toEqual([]);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("scrolling moves nothing on the page", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    const transforms = () =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>("#main *, [data-nav] nav")).map((el) => {
          const style = getComputedStyle(el);
          return `${style.transform}|${style.translate}|${style.scale}|${style.rotate}|${style.opacity}`;
        }),
      );
    const atTop = await transforms();
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 500; y < height; y += 500) {
      await page.evaluate((to) => window.scrollTo(0, to), y);
      expect(await transforms(), `at ${y}px`).toEqual(atTop);
    }
  });

  test("the orb is a still picture that scrolls away with the hero", async ({ page }) => {
    await page.goto("/");
    const layer = page.locator("[data-orb-mode=still]");
    await expect(layer).toHaveCount(1);
    expect(await layer.evaluate((el) => getComputedStyle(el).position)).toBe("absolute");
  });

  test("scrolling does not move the orb", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__orb?.p)).toBe(0);
  });
});
