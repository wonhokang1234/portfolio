import type { ProjectMeta } from "@/content/types";
import { ProjectCard } from "./ProjectCard";
import { Section } from "./Section";

export function Projects({ projects }: { projects: ProjectMeta[] }) {
  return (
    <Section id="projects" title="Projects">
      <ul className="flex flex-col gap-5">
        {projects.map((project) => (
          <li key={project.slug}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
