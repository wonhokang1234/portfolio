"use client";

import { useEffect } from "react";

const HOSTS = ".glass, .glass-light, .project-card";

/**
 * Renders nothing. Tells each glass panel where the pointer is over it, so
 * the panel's sheen and rim light (see `.glass` in globals.css) follow the
 * pointer. One passive listener for the whole page; touch and reduced
 * motion keep the light where the stylesheet puts it.
 */
export function GlassLight() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;

    const apply = () => {
      frame = 0;
      if (!last || !(last.target instanceof Element)) return;
      // a glass button inside a glass panel: both are under the pointer.
      // A project card is a host: its glass is a masked child that reads these values from it.
      for (let el = last.target.closest<HTMLElement>(HOSTS); el; ) {
        const box = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${Math.round(last.clientX - box.left)}px`);
        el.style.setProperty("--my", `${Math.round(last.clientY - box.top)}px`);
        el = el.parentElement?.closest<HTMLElement>(HOSTS) ?? null;
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      last = event;
      // at most one layout read per frame
      if (!frame) frame = requestAnimationFrame(apply);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
