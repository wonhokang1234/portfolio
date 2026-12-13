"use client";

import dynamic from "next/dynamic";
import { Component, useSyncExternalStore } from "react";
import { CssOrb } from "./CssOrb";
import {
  getIdle,
  getOrbMode,
  getServerIdle,
  getServerOrbMode,
  reportContextLost,
  subscribeIdle,
  subscribeOrbMode,
} from "./mode";

// three.js is only downloaded when the WebGL orb is actually used.
const OrbCanvas = dynamic(() => import("./OrbCanvas"), { ssr: false });

/**
 * The orb is decoration, so nothing it does may take the page down. If
 * three.js fails to download or the renderer fails to start, the CSS orb
 * takes over, the same as when the GPU drops the context.
 */
class OrbGuard extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    reportContextLost();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The fixed background layer that draws the orb behind all content. */
export function OrbLayer() {
  const mode = useSyncExternalStore(
    subscribeOrbMode,
    getOrbMode,
    getServerOrbMode,
  );
  const idle = useSyncExternalStore(subscribeIdle, getIdle, getServerIdle);
  if (mode === null) return null;
  return (
    <div
      data-orb-mode={mode}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {mode !== "webgl" ? (
        <CssOrb still={mode === "still"} />
      ) : idle ? (
        <OrbGuard>
          <OrbCanvas />
        </OrbGuard>
      ) : null}
    </div>
  );
}
