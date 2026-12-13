import { resolveOrbMode } from "./capability";
import type { OrbMode } from "./types";

// The mode is resolved once in the browser, then only changes if the
// reduced-motion setting changes or the WebGL context is lost.

let mode: OrbMode | null = null;
let contextLost = false;
const listeners = new Set<() => void>();

function detect(): OrbMode {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const webgl2 = !contextLost && document.createElement("canvas").getContext("webgl2") !== null;
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return resolveOrbMode({ reducedMotion, webgl2, deviceMemory });
}

function refresh() {
  mode = detect();
  listeners.forEach((listener) => listener());
}

export function subscribeOrbMode(listener: () => void): () => void {
  listeners.add(listener);
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", refresh);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", refresh);
  };
}

export function getOrbMode(): OrbMode {
  if (mode === null) mode = detect();
  return mode;
}

/** Nothing is drawn on the server; the orb appears after hydration. */
export function getServerOrbMode(): null {
  return null;
}

/** Called by the canvas when the GPU drops the context. The CSS orb takes over. */
export function reportContextLost() {
  contextLost = true;
  refresh();
}
