import { adaptForViewport, PROJECT_STATE, sampleOrb } from "./keyframes";
import { orb } from "./store";
import type { OrbState, RGB } from "./types";

export interface OrbTarget {
  state: OrbState;
  opacity: number;
  accents: RGB[];
}

/** What the orb should look like right now, from the store and viewport width. */
export function currentTarget(widthPx: number, p = orb.p): OrbTarget {
  if (orb.view === "project") {
    const { state, opacity } = adaptForViewport(PROJECT_STATE, widthPx);
    const tinted: OrbState = { ...state, weights: [orb.tint ? 1 : 0, 0, 0, 0] };
    return { state: tinted, opacity, accents: orb.tint ? [orb.tint] : [] };
  }
  const { state, opacity } = adaptForViewport(sampleOrb(p), widthPx);
  return { state, opacity: orb.view === "hidden" ? 0 : opacity, accents: orb.accents };
}
