import { expect, test } from "vitest";
import { resolveOrbMode } from "./capability";

test("reduced motion always gives the still orb", () => {
  expect(resolveOrbMode({ reducedMotion: true, webgl2: true })).toBe("still");
});

test("no WebGL2 gives the css orb", () => {
  expect(resolveOrbMode({ reducedMotion: false, webgl2: false })).toBe("css");
});

test("low memory devices get the css orb", () => {
  expect(resolveOrbMode({ reducedMotion: false, webgl2: true, deviceMemory: 2 })).toBe("css");
});

test("capable devices get webgl", () => {
  expect(resolveOrbMode({ reducedMotion: false, webgl2: true, deviceMemory: 8 })).toBe("webgl");
  expect(resolveOrbMode({ reducedMotion: false, webgl2: true })).toBe("webgl");
});
