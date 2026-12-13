"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { CssOrb } from "./CssOrb";
import { getIdle, getOrbMode, getServerIdle, getServerOrbMode, subscribeIdle, subscribeOrbMode } from "./mode";

// three.js is only downloaded when the WebGL orb is actually used.
const OrbCanvas = dynamic(() => import("./OrbCanvas"), { ssr: false });

/** The fixed background layer that draws the orb behind all content. */
export function OrbLayer() {
  const mode = useSyncExternalStore(subscribeOrbMode, getOrbMode, getServerOrbMode);
  const idle = useSyncExternalStore(subscribeIdle, getIdle, getServerIdle);
  if (mode === null) return null;
  return (
    <div
      data-orb-mode={mode}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {mode !== "webgl" ? <CssOrb still={mode === "still"} /> : idle ? <OrbCanvas /> : null}
    </div>
  );
}
