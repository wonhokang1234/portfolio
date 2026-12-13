"use client";

import { useEffect } from "react";
import { orb } from "@/orb/store";

/** Renders nothing. The resume is a plain document, so the orb steps aside. */
export function HideOrb() {
  useEffect(() => {
    orb.view = "hidden";
    orb.wakeColor = null;
  }, []);
  return null;
}
