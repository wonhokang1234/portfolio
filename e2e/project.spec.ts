import { expect, test } from "@playwright/test";
import { getDiagram } from "../src/content/diagrams";
import { hexToRgb, projects } from "./content";

const project = projects[0];
test.skip(!project, "no projects yet");

test("a project page opened directly shows the whole write-up and a tinted orb", async ({ page }) => {
  await page.goto(`/projects/${project.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
  await expect(page.getByText(project.role, { exact: true })).toBeVisible();
  await expect(page.getByText(project.outcome, { exact: true })).toBeVisible();
  await expect(page.getByText("Built with", { exact: true })).toBeVisible();
  for (const item of project.stack) {
    await expect(page.getByText(item.name).first()).toBeVisible();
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

test("the write-up is a few bullets with the key words picked out", async ({ page }) => {
  await page.goto(`/projects/${project.slug}`);
  const writeup = page.locator(".writeup");
  const bullets = project.body.split("\n").filter((line) => line.startsWith("- ")).length;
  await expect(writeup.locator("li")).toHaveCount(bullets);
  await expect(writeup.locator("p")).toHaveCount(0);
  const strong = writeup.locator("strong").first();
  await expect(strong).toBeVisible();
  // key words are brighter than the text around them
  const [word, around] = await strong.evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el.parentElement!).color]);
  expect(word).not.toBe(around);
});

test("the structure diagram lists every step in order, with its notes", async ({ page }) => {
  const diagram = getDiagram("en", project.slug)!;
  await page.goto(`/projects/${project.slug}`);
  await expect(page.getByRole("heading", { level: 2, name: "Structure" })).toBeVisible();
  const list = page.getByRole("list", { name: diagram.caption });
  await expect(list.locator(".flow-step b")).toHaveText(diagram.steps.map((step) => step.label));
  for (const step of diagram.steps) {
    if (step.note) await expect(list.getByText(step.note, { exact: true })).toBeVisible();
  }
  // each step sits below the one before it
  const tops = await list.locator(".flow-box").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  expect([...tops].sort((a, b) => a - b)).toEqual(tops);
});

test("a diagram with a feedback loop draws it beside the steps it joins and says what it is", async ({ page }) => {
  const looped = projects.find((candidate) => getDiagram("en", candidate.slug)?.loop);
  test.skip(!looped, "no project has a loop");
  const diagram = getDiagram("en", looped!.slug)!;
  await page.goto(`/projects/${looped!.slug}`);
  const loop = page.locator(".flow-loop");
  await expect(loop).toContainText(diagram.loop!.label);
  const ids = diagram.steps.map((step) => step.id);
  const boxes = page.locator(".flow-box");
  const from = (await boxes.nth(ids.indexOf(diagram.loop!.from)).boundingBox())!;
  const to = (await boxes.nth(ids.indexOf(diagram.loop!.to)).boundingBox())!;
  const line = (await loop.boundingBox())!;
  expect(line.y).toBeGreaterThan(to.y);
  expect(line.y).toBeLessThan(to.y + to.height);
  expect(line.y + line.height).toBeGreaterThan(from.y);
  expect(line.y + line.height).toBeLessThan(from.y + from.height);
  expect(line.x + line.width).toBeLessThanOrEqual(to.x + 1);
});

test.describe("on a 360px wide phone", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test("the diagram fits and every note stays on screen", async ({ page }) => {
    for (const candidate of projects) {
      await page.goto(`/projects/${candidate.slug}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), candidate.slug).toBeLessThanOrEqual(360);
      for (const note of await page.locator(".flow-note").all()) {
        const box = (await note.boundingBox())!;
        expect(box.x + box.width, candidate.slug).toBeLessThanOrEqual(360);
      }
    }
  });
});
