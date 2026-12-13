import type { OrbMode } from "./types";

export interface OrbEnv {
  reducedMotion: boolean;
  webgl2: boolean;
  /** navigator.deviceMemory in GB, where the browser reports it. */
  deviceMemory?: number;
}

export function resolveOrbMode(env: OrbEnv): OrbMode {
  if (env.reducedMotion) return "still";
  if (!env.webgl2) return "css";
  if (env.deviceMemory !== undefined && env.deviceMemory <= 2) return "css";
  return "webgl";
}
