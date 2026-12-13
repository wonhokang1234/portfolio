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
    <main id="main" tabIndex={-1} className="relative flex-1 px-5 pb-24 pt-28 sm:px-8">
      <OrbTint accent={project.accent} />
      {/* a faint wash of the project's colour, so the page keeps the tint the splash arrived with */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10" style={{ background: project.accent, opacity: 0.08 }} />

      <div className="mx-auto w-full max-w-5xl">
        <div className="lg:max-w-[46rem]">
          <Link
            href={localePath(locale, "/#projects")}
            className="text-focus underline decoration-focus/40 decoration-1 transition-colors duration-200 hover:decoration-focus"
          >
            {t.project.back}
          </Link>

          <header className="mt-6">
            <h1 className="text-[clamp(2.5rem,7vw,4.5rem)] font-semibold tracking-[-0.035em]">{project.title}</h1>
            <p className="mt-4 max-w-[38rem] text-xl leading-snug sm:text-[1.375rem]">{project.summary}</p>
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

          <GlassPanel className="mt-10 p-6 sm:p-8">
            <dl className="grid gap-6 sm:grid-cols-2">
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

          <GlassPanel as="article" className="mt-6 p-6 sm:p-8">
            <MDXRemote source={project.body} components={mdxComponents} />
          </GlassPanel>

          <GlassPanel as="section" className="mt-6 p-6 sm:p-8">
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
    </main>
  );
}
