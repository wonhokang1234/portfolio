import type { OrbMode } from "./types";

export interface OrbEnv {
  reducedMotion: boolean;
  webgl2: boolean;
  /** navigator.deviceMemory in GB, where the browser reports it. */
  deviceMemory?: number;
  /** The GPU's name, where the browser reports it. */
  renderer?: string;
}

/** Renderers that draw on the CPU. The orb's shader is far too heavy for them. */
const SOFTWARE = /swiftshader|llvmpipe|software|basic render/i;

export function resolveOrbMode(env: OrbEnv): OrbMode {
  if (env.reducedMotion) return "still";
  if (!env.webgl2) return "css";
  if (env.deviceMemory !== undefined && env.deviceMemory <= 2) return "css";
  if (env.renderer !== undefined && SOFTWARE.test(env.renderer)) return "css";
  return "webgl";
}
