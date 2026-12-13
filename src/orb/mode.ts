import { resolveOrbMode } from "./capability";
import type { OrbMode } from "./types";

// The mode is resolved once in the browser, then only changes if the
// reduced-motion setting changes or the WebGL context is lost.

let mode: OrbMode | null = null;
let contextLost = false;
const listeners = new Set<() => void>();

function detect(): OrbMode {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = contextLost ? null : document.createElement("canvas").getContext("webgl2");
  let renderer: string | undefined;
  if (gl) {
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    // this context was only for asking questions; free it for the real canvas
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return resolveOrbMode({ reducedMotion, webgl2: gl !== null, deviceMemory, renderer });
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

// The WebGL orb waits until the page has loaded and the browser is idle, so
// downloading three.js and compiling the shader never delay the text.

let idle = false;
const idleListeners = new Set<() => void>();

function markIdle() {
  idle = true;
  idleListeners.forEach((listener) => listener());
}

export function subscribeIdle(listener: () => void): () => void {
  idleListeners.add(listener);
  if (!idle && idleListeners.size === 1) {
    const whenLoaded = () => {
      if ("requestIdleCallback" in window) window.requestIdleCallback(markIdle, { timeout: 1500 });
      else setTimeout(markIdle, 300);
    };
    if (document.readyState === "complete") whenLoaded();
    else window.addEventListener("load", whenLoaded, { once: true });
  }
  return () => idleListeners.delete(listener);
}

export function getIdle(): boolean {
  return idle;
}

export function getServerIdle(): boolean {
  return false;
}
