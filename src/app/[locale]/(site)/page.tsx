import { notFound } from "next/navigation";
import { About } from "@/components/home/About";
import { Contact } from "@/components/home/Contact";
import { Experience } from "@/components/home/Experience";
import { Hero } from "@/components/home/Hero";
import { HomeScroll } from "@/components/home/HomeScroll";
import { Projects } from "@/components/home/Projects";
import { Stack } from "@/components/home/Stack";
import { getExperience } from "@/content/experience";
import { getProfile } from "@/content/profile";
import { getFeaturedProjects } from "@/content/projects";
import { getStackGroups } from "@/content/stack";
import type { Project, ProjectMeta } from "@/content/types";
import { getDictionary } from "@/i18n/dictionary";
import { isLocale } from "@/i18n/locale";

/** Cards only need the summary fields, so the write-up is not sent to the browser. */
function toMeta(project: Project): ProjectMeta {
  const meta: Partial<Project> = { ...project };
  delete meta.body;
  return meta as ProjectMeta;
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const profile = getProfile(locale);
  const projects = getFeaturedProjects(locale).map(toMeta);
  // the orb absorbs the colours of the first four featured projects
  const accents = projects.slice(0, 4).map((project) => project.accent);

  return (
    <main id="main" tabIndex={-1}>
      <HomeScroll accents={accents} />
      <Hero profile={profile} locale={locale} t={t.hero} />
      <About profile={profile} title={t.sections.about} />
      <Projects projects={projects} locale={locale} title={t.sections.projects} builtWith={t.builtWith} />
      <Stack groups={getStackGroups(locale)} accents={accents} title={t.sections.stack} />
      <Experience entries={getExperience(locale)} locale={locale} title={t.sections.experience} educationLabel={t.education} />
      <Contact
        profile={profile}
        locale={locale}
        title={t.sections.contact}
        lead={t.contact.lead}
        resumeLabel={t.contact.resume}
        credit={t.footer.credit(profile.name)}
        topLabel={t.footer.top}
      />
    </main>
  );
}
