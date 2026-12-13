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

test("software rendering gets the css orb, since the shader would run on the CPU", () => {
  expect(resolveOrbMode({ reducedMotion: false, webgl2: true, renderer: "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)" })).toBe("css");
  expect(resolveOrbMode({ reducedMotion: false, webgl2: true, renderer: "llvmpipe (LLVM 15.0.7, 256 bits)" })).toBe("css");
  expect(resolveOrbMode({ reducedMotion: false, webgl2: true, renderer: "ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)" })).toBe("webgl");
});
