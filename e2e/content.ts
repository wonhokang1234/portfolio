// Expected values come from the site's own content, so these tests keep
// passing when the sample content is replaced with the real thing.
import { experience } from "../src/content/experience";
import { profile } from "../src/content/profile";
import { getFeaturedProjects, getProjects } from "../src/content/projects";
import { hexToRgb } from "../src/orb/color";

export { experience, hexToRgb, profile };
export const projects = getProjects();
export const featured = getFeaturedProjects();
/** The first project shown on the home page. */
export const first = featured[0];
/** The first heading inside a project's write-up, if it has one. */
export const firstHeading = (body: string) => /^## (.+)$/m.exec(body)?.[1] ?? null;
