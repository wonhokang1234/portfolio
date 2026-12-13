import { adaptForViewport, PROJECT_STATE, sampleOrb } from "./keyframes";
import { orb } from "./store";
import type { OrbState, RGB } from "./types";

export interface OrbTarget {
  state: OrbState;
  opacity: number;
  accents: RGB[];
  /** True while the orb is held by a place on the page, which it must keep up with as the page scrolls. */
  docked: boolean;
}

/**
 * Where a dock is on screen, in the orb's units. The dock says how much of
 * its width the orb's body fills (`data-orb-dock`, 0..1). A dock that is not
 * laid out (hidden at this screen width) holds nothing.
 */
function dockPlace(el: HTMLElement): Pick<OrbState, "x" | "y" | "scale"> | null {
  const box = el.getBoundingClientRect();
  if (box.width === 0) return null;
  const fill = Number(el.dataset.orbDock) || 0.5;
  return {
    x: (box.left + box.width / 2) / window.innerWidth,
    y: (box.top + box.height / 2) / window.innerHeight,
    scale: (fill * box.width) / 2 / Math.min(window.innerWidth, window.innerHeight),
  };
}

/** What the orb should look like right now, from the store and viewport width. */
export function currentTarget(widthPx: number, p = orb.p): OrbTarget {
  if (orb.view === "project") {
    const { state, opacity } = adaptForViewport(PROJECT_STATE, widthPx);
    const tinted: OrbState = { ...state, weights: [orb.tint ? 1 : 0, 0, 0, 0] };
    return { state: tinted, opacity, accents: orb.tint ? [orb.tint] : [], docked: false };
  }
  const sampled = sampleOrb(p);
  const place = orb.view === "home" && orb.dock ? dockPlace(orb.dock) : null;
  if (place) return { state: { ...sampled, ...place }, opacity: 1, accents: orb.accents, docked: true };
  const { state, opacity } = adaptForViewport(sampled, widthPx);
  return { state, opacity: orb.view === "hidden" ? 0 : opacity, accents: orb.accents, docked: false };
}
