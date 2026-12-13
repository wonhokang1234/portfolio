"use client";

import Image from "next/image";
import Link from "next/link";
import { Tag } from "@/components/glass/Tag";
import type { ProjectMeta } from "@/content/types";
import { hexToRgb } from "@/orb/color";
import { orb } from "@/orb/store";
import { useSplashNavigate } from "@/splash/SplashProvider";

/**
 * One project on the home page. The whole card is the link. The card is a
 * slab of glass with a hole through it (see `.project-card` in globals.css);
 * `side` says which end the hole is at on wide screens.
 */
export function ProjectCard({
  project,
  href,
  builtWith,
  side,
  lead = false,
}: {
  project: ProjectMeta;
  href: string;
  builtWith: string;
  side: "left" | "right";
  /** The first project is set a size larger. */
  lead?: boolean;
}) {
  const splashNavigate = useSplashNavigate();
  const holed = !project.cover;
  const room = holed ? (side === "right" ? "md:pr-[15.5rem]" : "md:pl-[15.5rem]") : "";

  return (
    <Link
      href={href}
      data-project-card
      data-side={side}
      onClick={(event) => splashNavigate(event, href, project.accent)}
      // the mouse trail takes on the project's colour while over its card
      onPointerEnter={() => (orb.wakeColor = hexToRgb(project.accent))}
      onPointerLeave={() => (orb.wakeColor = null)}
      className="project-card depth-card group"
      style={{ "--accent": project.accent, ...(holed ? null : { "--hr": "0px" }) } as React.CSSProperties}
    >
      <span aria-hidden="true" className="glass project-pane" />
      {holed ? (
        <span aria-hidden="true" data-orb-dock="0.78" className="project-well">
          <span className="project-drop" />
        </span>
      ) : null}
      <div className={`relative flex flex-col justify-center p-6 sm:p-8 md:min-h-[15rem] md:p-10 ${room}`}>
        {project.cover ? (
          <Image
            src={project.cover}
            alt=""
            width={1200}
            height={675}
            sizes="(min-width: 1024px) 800px, 100vw"
            className="mb-6 aspect-video w-full rounded-2xl object-cover"
          />
        ) : null}
        <h3
          className={`font-semibold decoration-(--accent) decoration-2 underline-offset-[0.2em] group-hover:underline ${
            lead ? "text-[1.75rem] md:text-[2.5rem]" : "text-2xl md:text-[2rem]"
          } ${holed ? "max-md:pr-14" : ""}`}
        >
          {project.title}
        </h3>
        <p className={`mt-3 max-w-[38rem] text-slate ${lead ? "md:text-lg" : ""}`}>{project.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label={builtWith}>
          {project.stack.map((item) => (
            <li key={item.name}>
              <Tag>{item.name}</Tag>
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}
