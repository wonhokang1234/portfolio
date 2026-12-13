import { experienceIsSample } from "./experience";
import { profile } from "./profile";
import { getProjects } from "./projects";
import { findSampleContent } from "./site";
import { stackIsSample } from "./stack";

/** Files in this repository that still hold placeholder content. Server only: it reads the content folder. */
export function sampleContentFiles(): string[] {
  return findSampleContent({ profile, projects: getProjects(), experienceIsSample, stackIsSample });
}
