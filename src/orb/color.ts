import type { RGB } from "./types";

export function hexToRgb(hex: string): RGB {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!match) throw new Error(`Expected a colour like #rrggbb, got "${hex}"`);
  return [parseInt(match[1], 16) / 255, parseInt(match[2], 16) / 255, parseInt(match[3], 16) / 255];
}

/** The orb's own colour before it has absorbed anything: a pale, cool blue. */
export const BASE_COLOR: RGB = [0x8f / 255, 0xb8 / 255, 1];
