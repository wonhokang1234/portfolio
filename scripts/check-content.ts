// Fails if any placeholder content is left, so samples are never deployed.
import { profile } from "../src/content/profile";
import { getProjects } from "../src/content/projects";

const offenders = [
  ...(profile.sample ? ["src/content/profile.ts"] : []),
  ...getProjects()
    .filter((project) => project.sample)
    .map((project) => `content/projects/${project.slug}.mdx`),
];

if (offenders.length > 0) {
  console.error("Sample content is still in place:\n  " + offenders.join("\n  "));
  console.error("Replace it and set `sample` to false before deploying.");
  process.exit(1);
}
console.log("No sample content found.");
