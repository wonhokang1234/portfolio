"use client";

import Image from "next/image";
import Link from "next/link";
import { Tag } from "@/components/glass/Tag";
import type { ProjectMeta } from "@/content/types";
import { hexToRgb } from "@/orb/color";
import { orb } from "@/orb/store";
import { useSplashNavigate } from "@/splash/SplashProvider";

/** One project on the home page. The whole card is the link. */
export function ProjectCard({ project, href, builtWith }: { project: ProjectMeta; href: string; builtWith: string }) {
  const splashNavigate = useSplashNavigate();

  return (
    <Link
      href={href}
      data-project-card
      onClick={(event) => splashNavigate(event, href, project.accent)}
      // the mouse trail takes on the project's colour while over its card
      onPointerEnter={() => (orb.wakeColor = hexToRgb(project.accent))}
      onPointerLeave={() => (orb.wakeColor = null)}
      className="glass project-card group block overflow-hidden rounded-card"
      style={{ "--accent": project.accent } as React.CSSProperties}
    >
      {/* the project's colour, seen through the glass and gathered into a drop */}
      <span aria-hidden="true" className="project-haze" />
      {project.cover ? (
        <Image
          src={project.cover}
          alt=""
          width={1200}
          height={675}
          sizes="(min-width: 1024px) 640px, 100vw"
          className="aspect-video w-full object-cover"
        />
      ) : (
        <span aria-hidden="true" className="project-drop" />
      )}
      <div className={`p-6 sm:p-8 ${project.cover ? "" : "sm:pr-44"}`}>
        <h3
          className={`text-2xl font-semibold decoration-(--accent) decoration-2 underline-offset-[0.22em] group-hover:underline sm:text-[1.75rem] ${
            project.cover ? "" : "max-sm:pr-14"
          }`}
        >
          {project.title}
        </h3>
        <p className="mt-2.5 text-slate">{project.summary}</p>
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
