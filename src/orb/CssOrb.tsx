"use client";

import { useEffect, useRef } from "react";
import { currentTarget } from "./target";

const BASE = "143 184 255";

/**
 * The orb without WebGL: blurred gradients in a slowly morphing blob.
 * With `still` it does not animate and does not follow scroll.
 */
export function CssOrb({ still }: { still: boolean }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const apply = () => {
      const node = el.current;
      if (node) {
        const target = currentTarget(window.innerWidth, still ? 0 : undefined);
        const { state } = target;
        const size = state.scale * 2 * Math.min(window.innerWidth, window.innerHeight);
        node.style.setProperty("--orb-x", `${state.x * window.innerWidth - size / 2}px`);
        node.style.setProperty("--orb-y", `${state.y * window.innerHeight - size / 2}px`);
        node.style.setProperty("--orb-size", `${size}px`);
        node.style.opacity = String(target.opacity);
        for (let i = 0; i < 4; i++) {
          const accent = target.accents[i];
          const rgb = accent ? accent.map((c) => Math.round(c * 255)).join(" ") : BASE;
          node.style.setProperty(`--orb-c${i}`, `rgb(${rgb} / ${accent ? state.weights[i] : 0})`);
        }
      }
      frame = requestAnimationFrame(apply);
    };
    apply();
    return () => cancelAnimationFrame(frame);
  }, [still]);

  return <div ref={el} className={still ? "css-orb" : "css-orb css-orb-live"} />;
}
