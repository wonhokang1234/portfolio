import type { ProjectMeta } from "@/content/types";
import { type Locale, localePath } from "@/i18n/locale";
import { ProjectCard } from "./ProjectCard";

/** Where each card sits on the wide grid. They step from side to side, and the orb crosses with them. */
const PLACES = [
  "lg:col-span-9 lg:col-start-1",
  "lg:col-span-8 lg:col-start-5",
  "lg:col-span-8 lg:col-start-2",
  "lg:col-span-9 lg:col-start-4",
];

export function Projects({
  projects,
  locale,
  title,
  builtWith,
}: {
  projects: ProjectMeta[];
  locale: Locale;
  title: string;
  builtWith: string;
}) {
  return (
    <section id="projects" data-section aria-labelledby="projects-title" className="px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
      <div className="mx-auto w-full max-w-[90rem]">
        <h2 id="projects-title" className="text-[clamp(3rem,9.5vw,8.5rem)] font-semibold tracking-[-0.04em] lg:text-right">
          {title}
        </h2>
        <ul className="mt-8 grid gap-6 lg:mt-14 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-12">
          {projects.map((project, index) => (
            // the orb rests in a card's hole while the card is in the middle of the screen
            <li key={project.slug} data-project={project.accent} data-depth data-dock-zone="24" className={PLACES[index % PLACES.length]}>
              <ProjectCard
                project={project}
                href={localePath(locale, `/projects/${project.slug}`)}
                builtWith={builtWith}
                side={index % 2 === 0 ? "right" : "left"}
                lead={index === 0}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
