import { About } from "@/components/home/About";
import { Contact } from "@/components/home/Contact";
import { Experience } from "@/components/home/Experience";
import { Hero } from "@/components/home/Hero";
import { HomeScroll } from "@/components/home/HomeScroll";
import { Projects } from "@/components/home/Projects";
import { Stack } from "@/components/home/Stack";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { getFeaturedProjects } from "@/content/projects";
import { stackGroups } from "@/content/stack";
import type { Project, ProjectMeta } from "@/content/types";

/** Cards only need the summary fields, so the write-up is not sent to the browser. */
function toMeta(project: Project): ProjectMeta {
  const meta: Partial<Project> = { ...project };
  delete meta.body;
  return meta as ProjectMeta;
}

export default function HomePage() {
  const projects = getFeaturedProjects().map(toMeta);
  // the orb absorbs the colours of the first four featured projects
  const accents = projects.slice(0, 4).map((project) => project.accent);

  return (
    <main id="main" tabIndex={-1}>
      <HomeScroll accents={accents} />
      <Hero profile={profile} />
      <About profile={profile} />
      <Projects projects={projects} />
      <Stack groups={stackGroups} accents={accents} />
      <Experience entries={experience} />
      <Contact profile={profile} resumeHref="/resume" />
    </main>
  );
}
