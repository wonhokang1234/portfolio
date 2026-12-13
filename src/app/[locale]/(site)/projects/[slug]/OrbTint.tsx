"use client";

import { useEffect } from "react";
import { hexToRgb } from "@/orb/color";
import { orb } from "@/orb/store";

/** Renders nothing. Shrinks the bubble into the corner, in this project's colour, and gives the page's figures that colour too. */
export function OrbTint({ accent }: { accent: string }) {
  useEffect(() => {
    orb.view = "project";
    orb.tint = hexToRgb(accent);
    orb.wakeColor = null;
    document.documentElement.style.setProperty("--tint", accent);
    return () => {
      document.documentElement.style.removeProperty("--tint");
    };
  }, [accent]);
  return null;
}
