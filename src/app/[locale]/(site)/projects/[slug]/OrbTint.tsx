"use client";

import { useEffect } from "react";
import { hexToRgb } from "@/orb/color";
import { orb } from "@/orb/store";

/** Renders nothing. Puts the orb in its small project-page form, in this project's colour, and tints the page's small marks to match. */
export function OrbTint({ accent }: { accent: string }) {
  useEffect(() => {
    orb.view = "project";
    orb.tint = hexToRgb(accent);
    orb.wakeColor = null;
    orb.dock = null;
    document.documentElement.style.setProperty("--tint", accent);
    return () => {
      document.documentElement.style.removeProperty("--tint");
    };
  }, [accent]);
  return null;
}
