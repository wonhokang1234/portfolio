"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { SECTION_IDS } from "@/orb/keyframes";
import { orb } from "@/orb/store";
import type { RGB } from "@/orb/types";

/** Flat while an element is near the middle of the screen, easing to full lean at the edges. */
function lean(progress: number): number {
  const v = progress * 2 - 1;
  const t = Math.min(1, Math.max(0, (Math.abs(v) - 0.3) / 0.7));
  return Math.sign(v) * t * t * (3 - 2 * t);
}

/**
 * Connects the page's scroll position to the orb and to the depth of the
 * page. It only reads the scroll position: nothing is pinned and the page
 * scrolls exactly as the visitor scrolls it. With reduced motion none of it
 * runs and the page stays flat.
 */
export function useHomeScroll(accents: RGB[]) {
  useEffect(() => {
    orb.view = "home";
    orb.accents = accents;
    orb.tint = null;
    orb.p = 0;
    orb.dock = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const root = document.documentElement;
    const main = document.getElementById("main");
    if (!main) return;
    const last = SECTION_IDS.length - 1;
    const triggers: ScrollTrigger[] = [];
    const add = (vars: ScrollTrigger.Vars) => triggers.push(ScrollTrigger.create(vars));

    // Sections sit edge to edge, so exactly one of them spans the middle of
    // the screen. It owns the progress from half a step before its keyframe
    // to half a step after.
    SECTION_IDS.forEach((id, index) =>
      add({
        trigger: `#${id}`,
        start: "top center",
        end: "bottom center",
        onUpdate: (self) => {
          if (self.isActive) orb.p = Math.min(last, Math.max(0, index - 0.5 + self.progress));
        },
      }),
    );

    // The orb rests in a dock while the dock's zone spans the middle of the screen.
    main.querySelectorAll<HTMLElement>("[data-orb-dock]").forEach((dock) => {
      const zone = dock.closest<HTMLElement>("[data-dock-zone]");
      if (!zone) return;
      // neighbouring zones (project cards) reach across the gap between them, so the orb goes straight from one to the next
      const reach = Number(zone.dataset.dockZone) || 0;
      add({
        trigger: zone,
        start: `top-=${reach} center`,
        end: `bottom+=${reach} center`,
        onToggle: (self) => {
          if (self.isActive) orb.dock = dock;
          else if (orb.dock === dock) orb.dock = null;
        },
      });
    });

    // A project gives up its drop of colour as it passes the middle of the
    // screen, and the page takes that colour on until the next one.
    const projects = Array.from(main.querySelectorAll<HTMLElement>("[data-project]"));
    const retint = () => {
      const taken = projects.filter((project) => project.hasAttribute("data-absorbed")).pop();
      if (taken?.dataset.project) root.style.setProperty("--tint", taken.dataset.project);
      else root.style.removeProperty("--tint");
    };
    projects.forEach((project) =>
      add({
        trigger: project,
        start: "center 56%",
        onEnter: () => {
          project.setAttribute("data-absorbed", "");
          retint();
        },
        onLeaveBack: () => {
          project.removeAttribute("data-absorbed");
          retint();
        },
      }),
    );

    // Depth: see the "Depth" block in globals.css for what --v and --va do.
    const depths = Array.from(main.querySelectorAll<HTMLElement>("[data-depth]"));
    depths.forEach((el) => {
      const set = (self: ScrollTrigger) => {
        const v = lean(self.progress);
        el.style.setProperty("--v", v.toFixed(3));
        el.style.setProperty("--va", Math.abs(v).toFixed(3));
      };
      add({ trigger: el, start: "top bottom", end: "bottom top", onUpdate: set, onRefresh: set });
    });

    const hero = document.getElementById("hero");
    if (hero) {
      const set = (self: ScrollTrigger) => hero.style.setProperty("--hero", self.progress.toFixed(3));
      add({ trigger: hero, start: "top top", end: "bottom top", onUpdate: set, onRefresh: set });
    }

    return () => {
      triggers.forEach((trigger) => trigger.kill());
      orb.dock = null;
      root.style.removeProperty("--tint");
      projects.forEach((project) => project.removeAttribute("data-absorbed"));
      depths.forEach((el) => {
        el.style.removeProperty("--v");
        el.style.removeProperty("--va");
      });
      hero?.style.removeProperty("--hero");
    };
  }, [accents]);
}
