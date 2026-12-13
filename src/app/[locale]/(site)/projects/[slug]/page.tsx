import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ButtonLink } from "@/components/glass/ButtonLink";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { mdxComponents } from "@/components/mdx";
import { getProject, getProjects } from "@/content/projects";
import { STACK_GROUP_ORDER } from "@/content/types";
import { getDictionary } from "@/i18n/dictionary";
import { LOCALES, isLocale, localePath } from "@/i18n/locale";
import { OrbTint } from "./OrbTint";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => getProjects(locale).map((project) => ({ locale, slug: project.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const project = getProject(locale, slug);
  if (!project) return { title: getDictionary(locale).notFound.title };
  return {
    title: project.title,
    description: project.summary,
    alternates: { languages: { en: `/en/projects/${slug}`, ko: `/ko/projects/${slug}`, "x-default": `/en/projects/${slug}` } },
    openGraph: { title: project.title, description: project.summary },
  };
}

export default async function ProjectPage({ params }: PageProps<"/[locale]/projects/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const project = getProject(locale, slug);
  if (!project) notFound();
  const t = getDictionary(locale);

  const stack = [...project.stack].sort(
    (a, b) => STACK_GROUP_ORDER.indexOf(a.group) - STACK_GROUP_ORDER.indexOf(b.group),
  );

  return (
    <main id="main" tabIndex={-1} className="relative flex-1 px-5 pb-28 pt-28 sm:px-8 lg:px-12">
      <OrbTint accent={project.accent} />
      {/* a faint wash of the project's colour, so the page keeps the tint the splash arrived with */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10" style={{ background: project.accent, opacity: 0.08 }} />

      <div className="mx-auto w-full max-w-[90rem]">
        <Link
          href={localePath(locale, "/#projects")}
          className="text-focus underline decoration-focus/40 decoration-1 transition-colors duration-200 hover:decoration-focus"
        >
          {t.project.back}
        </Link>

        {/* the title runs wide, toward the orb; everything under it hangs off an uneven two-column grid */}
        <header className="mt-6 lg:mt-10">
          <h1 className="max-w-[18ch] text-[clamp(2.5rem,7.5vw,6.5rem)] font-semibold tracking-[-0.04em]">{project.title}</h1>
          <p className="mt-5 max-w-[40rem] text-xl leading-snug sm:text-2xl">{project.summary}</p>
          {project.links.live || project.links.code ? (
            <div className="mt-6 flex flex-wrap gap-3">
              {project.links.live ? <ButtonLink href={project.links.live}>{t.project.live}</ButtonLink> : null}
              {project.links.code ? (
                <ButtonLink href={project.links.code} variant="ghost">
                  {t.project.code}
                </ButtonLink>
              ) : null}
            </div>
          ) : null}
        </header>

        <div className="mt-10 grid gap-6 lg:mt-16 lg:grid-cols-12 lg:items-start lg:gap-x-8">
          {/* the facts stay beside the write-up while it scrolls */}
          <GlassPanel className="p-6 sm:p-8 lg:sticky lg:top-24 lg:col-span-4">
            <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <dt className="font-display text-lg font-semibold">{t.project.role}</dt>
                <dd className="mt-1 text-slate">{project.role}</dd>
              </div>
              <div>
                <dt className="font-display text-lg font-semibold">{t.project.outcome}</dt>
                <dd className="mt-1 text-slate">{project.outcome}</dd>
              </div>
            </dl>
          </GlassPanel>

          <div className="lg:col-span-8">
            <GlassPanel as="article" className="p-6 sm:p-10">
              <MDXRemote source={project.body} components={mdxComponents} />
            </GlassPanel>

            <GlassPanel as="section" className="mt-6 p-6 sm:p-10 lg:ml-16">
              <h2 className="mb-5 text-3xl font-semibold">{t.builtWith}</h2>
              <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
                {stack.map((item) => (
                  <li key={item.name} className="border-t border-ink/10 pt-3">
                    <p className="font-display text-lg font-semibold">{item.name}</p>
                    {item.why ? <p className="text-slate">{item.why}</p> : null}
                  </li>
                ))}
              </ul>
            </GlassPanel>
          </div>
        </div>
      </div>
    </main>
  );
}
