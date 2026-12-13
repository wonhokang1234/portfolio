"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { orb } from "@/orb/store";

/**
 * Renders nothing. The one thing scrolling does on this site: as the first
 * screen leaves, the bubble shrinks into the margin. With reduced motion it
 * does not even do that; the bubble is a still picture on the first screen.
 */
export function HomeScroll() {
  useEffect(() => {
    orb.view = "home";
    orb.p = 0;
    orb.tint = null;
    orb.wakeColor = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      onUpdate: (self) => (orb.p = self.progress),
      onRefresh: (self) => (orb.p = self.progress),
    });
    return () => trigger.kill();
  }, []);

  return null;
}
