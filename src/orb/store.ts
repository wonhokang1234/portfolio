import type { RGB } from "./types";

/**
 * The one link between page code and the bubble's renderer. Pages write to
 * it (scroll, route, hover); the renderer reads it every frame. It is mutable
 * on purpose so that writes never cause React renders.
 */
export const orb: {
  view: "home" | "project" | "hidden";
  /** How far the home page's first screen has scrolled away, 0..1. */
  p: number;
  /** The colour of the project page being read. */
  tint: RGB | null;
  /** The colour of the project under the pointer. The bubble and the mouse trail take it on. */
  wakeColor: RGB | null;
} = {
  view: "home",
  p: 0,
  tint: null,
  wakeColor: null,
};

// A handle for debugging and browser tests: `__orb` in the console shows the live state.
if (typeof window !== "undefined") {
  (window as Window & { __orb?: typeof orb }).__orb = orb;
}
