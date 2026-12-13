/** Colour with each channel in 0..1. */
export type RGB = [number, number, number];

export type OrbMode = "webgl" | "css" | "still";

export interface OrbState {
  /** Centre, as a fraction of the viewport from the top-left. */
  x: number;
  y: number;
  /** Radius as a fraction of the shorter viewport side. */
  scale: number;
  /** How much of each absorbed colour is showing, 0..1. */
  weights: [number, number, number, number];
  /** 0..4, fractional while one is appearing. */
  satellites: number;
}
