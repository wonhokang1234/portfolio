/** How much colour a pointer stamp leaves, from pointer speed. 0..1. */
export function stampStrength(speedPxPerMs: number): number {
  // a zero-length frame gives 0/0; one bad value would stay in the wake buffer for good
  if (Number.isNaN(speedPxPerMs)) return 0;
  return Math.min(1, Math.max(0, speedPxPerMs / 2));
}

/** What the wake buffer is multiplied by after `dtSeconds`. Under 5% after one second. */
export function decayFactor(dtSeconds: number): number {
  return Math.exp(-3 * dtSeconds);
}
