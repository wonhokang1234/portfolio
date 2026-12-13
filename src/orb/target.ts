import { BASE_COLOR } from "./color";
import { orbAt } from "./keyframes";
import { orb } from "./store";
import type { OrbState, RGB } from "./types";

export interface OrbTarget {
  state: OrbState;
  opacity: number;
  /** The colour inside the glass. */
  tint: RGB;
  /** How much of that colour shows, 0..1. Faint at rest, full once it has picked up a project's colour. */
  strength: number;
}

/** How much of its own blue the bubble shows when nothing has coloured it. */
const AT_REST = 0.3;

/** What the bubble should look like right now, from the store and the viewport width. */
export function currentTarget(widthPx: number, p = orb.p): OrbTarget {
  const view = orb.view === "project" ? "project" : "home";
  const { state, opacity } = orbAt(view, p, widthPx);
  const picked = view === "project" ? orb.tint : orb.wakeColor;
  return {
    state,
    opacity: orb.view === "hidden" ? 0 : opacity,
    tint: picked ?? BASE_COLOR,
    strength: picked ? 1 : AT_REST,
  };
}
