import type { ProjectMeta } from "@/content/types";
import { type Locale, localePath } from "@/i18n/locale";
import { ProjectCard } from "./ProjectCard";
import { Section } from "./Section";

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
    <Section id="projects" title={title}>
      <ul className="flex flex-col gap-5">
        {projects.map((project) => (
          <li key={project.slug}>
            <ProjectCard project={project} href={localePath(locale, `/projects/${project.slug}`)} builtWith={builtWith} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
