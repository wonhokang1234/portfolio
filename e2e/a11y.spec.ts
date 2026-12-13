import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { projects } from "./content";

const pages = ["/", ...(projects[0] ? [`/projects/${projects[0].slug}`, `/ko/projects/${projects[0].slug}`] : []), "/resume", "/projects/does-not-exist", "/ko", "/ko/resume"];

for (const path of pages) {
  test(`${path} has no serious accessibility problems`, async ({ page }) => {
    await page.goto(path);
    await page.locator("h1").waitFor();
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

  test("hovering a project card does not spin its drop", async ({ page }) => {
    await page.goto("/");
    // only cards without a cover image show the drop
    const card = page.locator("[data-project-card]:has(.project-drop)").first();
    test.skip((await card.count()) === 0, "every featured project has a cover image");
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    const drop = card.locator(".project-drop");
    expect(await drop.evaluate((el) => getComputedStyle(el).rotate)).toBe("none");
    expect(await drop.evaluate((el) => getComputedStyle(el).scale)).toBe("none");
  });

  test("scrolling does not move the orb", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__orb?.p)).toBe(0);
  });
});
