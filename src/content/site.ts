/**
 * The site's public address, used for link previews. An explicit setting
 * wins; on Vercel the production address is used; locally it is localhost.
 */
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL;
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/** The files that still hold placeholder content. Empty when the site is ready to share. */
export function findSampleContent(content: {
  profile: { sample: boolean };
  projects: { slug: string; sample: boolean }[];
  experienceIsSample: boolean;
  stackIsSample: boolean;
}): string[] {
  return [
    ...(content.profile.sample ? ["src/content/profile.ts"] : []),
    ...content.projects.filter((project) => project.sample).map((project) => `content/projects/${project.slug}.mdx`),
    ...(content.experienceIsSample ? ["src/content/experience.ts"] : []),
    ...(content.stackIsSample ? ["src/content/stack.ts"] : []),
  ];
}
