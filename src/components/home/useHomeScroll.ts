"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { SECTION_IDS } from "@/orb/keyframes";
import { orb } from "@/orb/store";
import type { RGB } from "@/orb/types";

/**
 * Feeds the page's scroll position to the orb. It only reads the scroll
 * position: nothing is pinned and the page scrolls exactly as the visitor
 * scrolls it.
 */
export function useHomeScroll(accents: RGB[]) {
  useEffect(() => {
    orb.view = "home";
    orb.accents = accents;
    orb.tint = null;
    orb.p = 0;
    // with reduced motion the orb stays as it is in the hero
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const last = SECTION_IDS.length - 1;
    // Sections sit edge to edge, so exactly one of them spans the middle of
    // the screen. It owns the progress from half a step before its keyframe
    // to half a step after.
    const triggers = SECTION_IDS.map((id, index) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: "top center",
        end: "bottom center",
        onUpdate: (self) => {
          if (self.isActive) orb.p = Math.min(last, Math.max(0, index - 0.5 + self.progress));
        },
      }),
    );
    return () => triggers.forEach((trigger) => trigger.kill());
  }, [accents]);
}
