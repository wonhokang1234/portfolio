import type { RGB } from "./types";

/**
 * The one link between page code and the orb renderer. Pages write to it
 * (scroll, route, hover); the renderer reads it every frame. It is mutable
 * on purpose so that writes never cause React renders.
 */
export const orb: {
  view: "home" | "project" | "hidden";
  /** Home scroll progress, 0..5. */
  p: number;
  /** Project page colour. */
  tint: RGB | null;
  /** Up to four colours the orb absorbs on the home page. */
  accents: RGB[];
  /** Pointer wake colour. Null means use the orb's own palette. */
  wakeColor: RGB | null;
  /** Index of the stack group whose satellite is highlighted, 0..3. */
  highlightGroup: number | null;
} = {
  view: "home",
  p: 0,
  tint: null,
  accents: [],
  wakeColor: null,
  highlightGroup: null,
};

// A handle for debugging and browser tests: `__orb` in the console shows the live state.
if (typeof window !== "undefined") {
  (window as Window & { __orb?: typeof orb }).__orb = orb;
}
