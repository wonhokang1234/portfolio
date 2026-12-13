import { expect, test } from "@playwright/test";
import { koreanProfile, koreanProjects, profile } from "./content";

// The country header is added by the host in production. Locally nothing adds it, so tests can set it.
const from = (country: string) => ({ extraHTTPHeaders: { "x-vercel-ip-country": country } });

test.describe("a visitor in South Korea", () => {
  test.use(from("KR"));

  test("lands on the Korean site", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/ko$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(koreanProfile.name);
    await expect(page.getByRole("heading", { level: 2, name: "프로젝트" })).toBeVisible();
  });

  test("keeps the rest of the address", async ({ page }) => {
    await page.goto("/resume");
    await expect(page).toHaveURL(/\/ko\/resume$/);
    await expect(page.getByRole("heading", { level: 2, name: "경력" })).toBeVisible();
  });

  test("can switch to English, and the choice sticks", async ({ page }) => {
    await page.goto("/");
    await page.locator("nav [data-language-switch]").click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(profile.name);
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
  });

  test("reads a project in Korean", async ({ page }) => {
    const project = koreanProjects[0];
    await page.goto(`/projects/${project.slug}`);
    await expect(page).toHaveURL(new RegExp(`/ko/projects/${project.slug}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
    await expect(page.getByText(project.outcome, { exact: true })).toBeVisible();
  });

  test("sees the not-found page in Korean", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("페이지를 찾을 수 없습니다");
  });

  test("fits a 360px screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    for (const path of ["/", `/projects/${koreanProjects[0].slug}`, "/resume"]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});

test.describe("a visitor elsewhere whose browser is set to Korean", () => {
  test.use({ ...from("GB"), locale: "ko-KR" });

  test("lands on the English site, because location decides", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });
});

test.describe("when the country is unknown", () => {
  test.use({ locale: "ko-KR" });

  test("the browser's language decides", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/ko$/);
  });
});

test("the language switch keeps the visitor on the same page", async ({ page }) => {
  await page.goto("/en/resume");
  await page.locator("[data-language-switch]").click();
  await expect(page).toHaveURL(/\/ko\/resume$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(koreanProfile.name);
});

test("each language points search engines at the other", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator('link[rel="alternate"][hreflang="ko"]')).toHaveAttribute("href", /\/ko$/);
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", /\/en$/);
});

test("an address that already has a language is left alone", async ({ page }) => {
  const response = await page.goto("/ko");
  expect(response?.request().redirectedFrom()).toBeNull();
});
