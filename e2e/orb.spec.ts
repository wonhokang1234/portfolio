import { expect, test, type Page } from "@playwright/test";

const layer = "[data-orb-mode]";

/**
 * Headless browsers draw WebGL on the CPU, which the site treats as "no GPU".
 * These tests are about machines with a real GPU, so report one.
 */
async function pretendHardwareGpu(page: Page) {
  await page.addInitScript(() => {
    const original = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (this: WebGL2RenderingContext, name: number) {
      if (name === 0x9246 || name === this.RENDERER) return "ANGLE (Apple, ANGLE Metal Renderer: Apple M2)";
      return original.call(this, name);
    };
  });
}

test("capable browsers get the WebGL orb, hidden from assistive tech", async ({ page }) => {
  await pretendHardwareGpu(page);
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
  await pretendHardwareGpu(page);
  await page.goto("/lab");
  const canvas = page.locator(`${layer} canvas`);
  await expect(canvas).toHaveCount(1);
  await canvas.evaluate((el) => el.dispatchEvent(new Event("webglcontextlost", { cancelable: true })));
  await expect(page.locator(layer)).toHaveAttribute("data-orb-mode", "css");
  await expect(page.getByTestId("lab-sample-text")).toBeVisible();
});

test("a browser that draws WebGL on the CPU gets the CSS orb", async ({ page }) => {
  await page.addInitScript(() => {
    const original = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (this: WebGL2RenderingContext, name: number) {
      if (name === 0x9246 || name === this.RENDERER) return "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))";
      return original.call(this, name);
    };
  });
  await page.goto("/lab");
  await expect(page.locator(layer)).toHaveAttribute("data-orb-mode", "css");
});

test("if the WebGL orb fails to start, the page falls back to the CSS orb instead of crashing", async ({ page }) => {
  await pretendHardwareGpu(page);
  // the capability probe uses a detached canvas; the real one is in the page
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
      if (this.isConnected) throw new Error("simulated renderer failure");
      return (original as (...a: unknown[]) => unknown).apply(this, args);
    } as typeof original;
  });
  await page.goto("/lab");
  await expect(page.locator(layer)).toHaveAttribute("data-orb-mode", "css");
  await expect(page.getByTestId("lab-sample-text")).toBeVisible();
});
