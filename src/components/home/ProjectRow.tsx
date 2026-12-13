"use client";

import Link from "next/link";
import type { ProjectMeta } from "@/content/types";
import { hexToRgb } from "@/orb/color";
import { orb } from "@/orb/store";
import { useSplashNavigate } from "@/splash/SplashProvider";

/**
 * One project on the home page: its name, when, and one line. The whole row
 * is the link. Pointing at it lends the bubble and the mouse trail the
 * project's colour; clicking it carries that colour to the project's page.
 */
export function ProjectRow({ project, href, when }: { project: ProjectMeta; href: string; when: string }) {
  const splashNavigate = useSplashNavigate();
  const lend = () => (orb.wakeColor = hexToRgb(project.accent));
  const takeBack = () => (orb.wakeColor = null);

  return (
    <Link
      href={href}
      data-project-card
      onClick={(event) => splashNavigate(event, href, project.accent)}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") lend();
      }}
      onPointerLeave={takeBack}
      onFocus={lend}
      onBlur={takeBack}
      className="project-row"
      style={{ "--accent": project.accent } as React.CSSProperties}
    >
      <h3>{project.title}</h3>
      <span className="when">{when}</span>
      <p>{project.summary}</p>
    </Link>
  );
}
