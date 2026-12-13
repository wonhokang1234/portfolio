import { LOCALES } from "@/i18n/locale";
import { experienceIsSample } from "./experience";
import { getProfile } from "./profile";
import { getProjects } from "./projects";
import { findSampleContent } from "./site";
import { stackIsSample } from "./stack";

/** Files in this repository that still hold placeholder content. Server only: it reads the content folder. */
export function sampleContentFiles(): string[] {
  return LOCALES.flatMap((locale) =>
    findSampleContent({
      profile: getProfile(locale),
      projects: getProjects(locale).map((project) => ({ ...project, slug: `${locale}/${project.slug}` })),
      experienceIsSample,
      stackIsSample,
    }),
  ).filter((file, index, all) => all.indexOf(file) === index);
}
