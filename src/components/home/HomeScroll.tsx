"use client";

import { useMemo } from "react";
import { hexToRgb } from "@/orb/color";
import { useHomeScroll } from "./useHomeScroll";

/** Renders nothing. Connects the home page's scroll position to the orb. */
export function HomeScroll({ accents }: { accents: string[] }) {
  const key = accents.join(",");
  const colors = useMemo(() => (key ? key.split(",").map(hexToRgb) : []), [key]);
  useHomeScroll(colors);
  return null;
}
