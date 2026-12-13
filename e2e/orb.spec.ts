import { expect, test } from "@playwright/test";

const layer = "[data-orb-mode]";

test("capable browsers get the WebGL orb, hidden from assistive tech", async ({ page }) => {
  await page.goto("/lab");
  await expect(page.locator(layer)).toHaveAttribute("data-orb-mode", "webgl");
  await expect(page.locator(layer)).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(`${layer} canvas`)).toHaveCount(1);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("gets a still orb with no canvas", async ({ page }) => {
    await page.goto("/lab");
    await expect(page.locator(layer)).toHaveAttribute("data-orb-mode", "still");
    await expect(page.locator(`${layer} canvas`)).toHaveCount(0);
  });
});

test("browsers without WebGL2 get the CSS orb and readable text", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === "webgl2") return null;
      return (original as (...args: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto("/lab");
  await expect(page.locator(layer)).toHaveAttribute("data-orb-mode", "css");
  await expect(page.getByTestId("lab-sample-text")).toBeVisible();
});

test("losing the WebGL context switches to the CSS orb", async ({ page }) => {
  await page.goto("/lab");
  const canvas = page.locator(`${layer} canvas`);
  await expect(canvas).toHaveCount(1);
  await canvas.evaluate((el) => el.dispatchEvent(new Event("webglcontextlost", { cancelable: true })));
  await expect(page.locator(layer)).toHaveAttribute("data-orb-mode", "css");
  await expect(page.getByTestId("lab-sample-text")).toBeVisible();
});
