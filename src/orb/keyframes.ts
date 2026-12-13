import type { OrbState } from "./types";

/** The first screen: the bubble is large and sits beside the headline. */
export const HERO: OrbState = { x: 0.77, y: 0.45, scale: 0.22 };
/** The rest of the home page: smaller, parked in the right margin beside the text column. */
export const REST: OrbState = { x: 0.87, y: 0.5, scale: 0.13 };
/** Project pages: a small one in the corner. */
export const PROJECT: OrbState = { x: 0.88, y: 0.3, scale: 0.1 };

/** Below this width the text column fills the screen and there is no margin to park in. */
export const NARROW = 1024;
const NARROW_HERO: OrbState = { x: 0.74, y: 0.22, scale: 0.17 };
const NARROW_PROJECT: OrbState = { x: 0.84, y: 0.16, scale: 0.1 };

const mix = (a: number, b: number, t: number) => a * (1 - t) + b * t;

/**
 * Where the bubble is and how visible it is. `p` is how far the first screen
 * of the home page has scrolled away, 0..1. That is the only thing scrolling
 * does to it. Pure, so jumping to a place and scrolling there give the same bubble.
 */
export function orbAt(view: "home" | "project", p: number, widthPx: number): { state: OrbState; opacity: number } {
  const narrow = widthPx < NARROW;
  if (view === "project") return narrow ? { state: NARROW_PROJECT, opacity: 0.35 } : { state: PROJECT, opacity: 1 };
  const t = Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0;
  // with nowhere to park, it stays where it was and fades as the text scrolls over it
  if (narrow) return { state: NARROW_HERO, opacity: 1 - t };
  return {
    state: { x: mix(HERO.x, REST.x, t), y: mix(HERO.y, REST.y, t), scale: mix(HERO.scale, REST.scale, t) },
    opacity: 1,
  };
}
