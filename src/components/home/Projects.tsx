import { formatSince } from "@/content/format";
import type { ProjectMeta } from "@/content/types";
import { type Locale, localePath } from "@/i18n/locale";
import { ProjectRow } from "./ProjectRow";

export function Projects({ projects, locale, title }: { projects: ProjectMeta[]; locale: Locale; title: string }) {
  return (
    <section id="projects" data-section aria-labelledby="projects-title" className="section page">
      <h2 id="projects-title">{title}</h2>
      <ul>
        {projects.map((project) => (
          <li key={project.slug}>
            <ProjectRow
              project={project}
              href={localePath(locale, `/projects/${project.slug}`)}
              when={formatSince(project.start, project.end, locale)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
