import type { OrbState } from "./types";

export const SECTION_IDS = ["hero", "about", "projects", "stack", "experience", "contact"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/**
 * One keyframe per home section, reached when that section is centred. On
 * wide screens most sections also give the orb a dock (see store.ts), which
 * wins while it is on screen; these are where the orb is in between, and on
 * screens too narrow for docks.
 */
const KEYFRAMES: ReadonlyArray<Pick<OrbState, "x" | "y" | "scale">> = [
  { x: 0.76, y: 0.43, scale: 0.31 },
  { x: 0.2, y: 0.5, scale: 0.22 },
  { x: 0.5, y: 0.5, scale: 0.1 },
  { x: 0.46, y: 0.5, scale: 0.12 },
  { x: 0.84, y: 0.28, scale: 0.12 },
  { x: 0.3, y: 0.6, scale: 0.34 },
];

const LAST = KEYFRAMES.length - 1;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, t: number) => a * (1 - t) + b * t;

/**
 * The orb's look for a home page scroll position. `p` is the section index
 * plus progress toward the next one, 0..5. Pure, so jumping straight to a
 * section and scrolling there give the same orb.
 */
export function sampleOrb(p: number): OrbState {
  const q = Number.isFinite(p) ? clamp(p, 0, LAST) : 0;
  const i = Math.min(Math.floor(q), LAST - 1);
  const t = q - i;
  const a = KEYFRAMES[i];
  const b = KEYFRAMES[i + 1];
  const weight = (n: number) => clamp((q - 1.5) * 4 - n, 0, 1);
  return {
    x: mix(a.x, b.x, t),
    y: mix(a.y, b.y, t),
    scale: mix(a.scale, b.scale, t),
    weights: [weight(0), weight(1), weight(2), weight(3)],
    satellites: clamp((q - 2.5) * 4, 0, 4),
  };
}

/** The small companion shown on project pages. */
export const PROJECT_STATE: OrbState = {
  x: 0.9,
  y: 0.3,
  scale: 0.12,
  weights: [0, 0, 0, 0],
  satellites: 0,
};

const NARROW = 768;
/** Below this scale the orb is the small companion, not the hero or contact orb. */
const COMPANION_MAX = 0.25;

/**
 * On narrow screens there is no room beside the text, so the orb sits behind
 * it: centred, and the companion is larger but softer so text stays readable.
 */
export function adaptForViewport(state: OrbState, widthPx: number): { state: OrbState; opacity: number } {
  if (widthPx >= NARROW) return { state, opacity: 1 };
  const companion = state.scale < COMPANION_MAX;
  return {
    state: { ...state, x: 0.5, scale: companion ? state.scale * 1.6 : state.scale },
    opacity: companion ? 0.6 : 1,
  };
}
