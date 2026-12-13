"use client";

import Image from "next/image";
import Link from "next/link";
import { Tag } from "@/components/glass/Tag";
import type { ProjectMeta } from "@/content/types";
import { hexToRgb } from "@/orb/color";
import { orb } from "@/orb/store";
import { useSplashNavigate } from "@/splash/SplashProvider";

/** One project on the home page. The whole card is the link. */
export function ProjectCard({ project }: { project: ProjectMeta }) {
  const splashNavigate = useSplashNavigate();
  const href = `/projects/${project.slug}`;

  return (
    <Link
      href={href}
      data-project-card
      onClick={(event) => splashNavigate(event, href, project.accent)}
      // the mouse trail takes on the project's colour while over its card
      onPointerEnter={() => (orb.wakeColor = hexToRgb(project.accent))}
      onPointerLeave={() => (orb.wakeColor = null)}
      className="glass group block overflow-hidden rounded-card transition-transform duration-300 ease-out hover:-translate-y-1"
    >
      {project.cover ? (
        <Image
          src={project.cover}
          alt=""
          width={1200}
          height={675}
          sizes="(min-width: 1024px) 640px, 100vw"
          className="aspect-video w-full object-cover"
        />
      ) : null}
      <div className="flex gap-5 p-6 sm:p-7">
        {/* a drop of the project's colour, the same one the orb absorbs */}
        <span
          aria-hidden="true"
          className="mt-1 h-10 w-10 shrink-0 rounded-[46%_54%_52%_48%/50%_46%_54%_50%]"
          style={{
            background: `radial-gradient(circle at 32% 28%, white, ${project.accent} 62%)`,
            boxShadow: `0 8px 20px -8px ${project.accent}`,
          }}
        />
        <div>
          <h3 className="text-2xl font-semibold group-hover:underline">{project.title}</h3>
          <p className="mt-2 text-slate">{project.summary}</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Built with">
            {project.stack.map((item) => (
              <li key={item.name}>
                <Tag>{item.name}</Tag>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Link>
  );
}
