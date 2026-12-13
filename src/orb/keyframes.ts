import type { OrbState } from "./types";

export const SECTION_IDS = ["hero", "about", "projects", "stack", "experience", "contact"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** One keyframe per home section, reached when that section is centred. */
const KEYFRAMES: ReadonlyArray<Pick<OrbState, "x" | "y" | "scale">> = [
  { x: 0.72, y: 0.5, scale: 0.32 },
  { x: 0.88, y: 0.5, scale: 0.14 },
  { x: 0.9, y: 0.5, scale: 0.14 },
  { x: 0.88, y: 0.5, scale: 0.16 },
  { x: 0.88, y: 0.5, scale: 0.16 },
  { x: 0.5, y: 0.5, scale: 0.36 },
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
