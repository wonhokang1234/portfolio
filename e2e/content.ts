// Expected values come from the site's own content, so these tests keep
// passing when the sample content is replaced with the real thing.
import { getProfile } from "../src/content/profile";
import { getFeaturedProjects, getProjects } from "../src/content/projects";
import { hexToRgb } from "../src/orb/color";

export { hexToRgb };
// Tests visit addresses without a language. The test browser asks for English, so they land on /en.
export const profile = getProfile("en");
export const koreanProfile = getProfile("ko");
export const projects = getProjects("en");
export const koreanProjects = getProjects("ko");
export const featured = getFeaturedProjects("en");
/** The first project shown on the home page. */
export const first = featured[0];
/** The first heading inside a project's write-up, if it has one. */
export const firstHeading = (body: string) => /^## (.+)$/m.exec(body)?.[1] ?? null;
