import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Flow } from "@/components/Flow";
import { mdxComponents } from "@/components/mdx";
import { getDiagram } from "@/content/diagrams";
import { formatRange } from "@/content/format";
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
  const diagram = getDiagram(locale, slug);
  const stack = [...project.stack].sort(
    (a, b) => STACK_GROUP_ORDER.indexOf(a.group) - STACK_GROUP_ORDER.indexOf(b.group),
  );

  return (
    <main id="main" tabIndex={-1} className="flex-1 pb-20 pt-24 lg:pt-32">
      <OrbTint accent={project.accent} />
      <div className="page">
        <Link href={localePath(locale, "/#projects")} className="link text-slate!">
          {t.project.back}
        </Link>
        <header className="mt-8 max-w-[36rem]">
          <h1 className="text-[clamp(1.75rem,4vw,2.4rem)] font-medium tracking-[-0.02em]">{project.title}</h1>
          <p className="mt-3 text-lg text-slate">{project.summary}</p>
          {project.links.live || project.links.code ? (
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
              {project.links.live ? (
                <li>
                  <a href={project.links.live} className="link">
                    {t.project.live}
                  </a>
                </li>
              ) : null}
              {project.links.code ? (
                <li>
                  <a href={project.links.code} className="link">
                    {t.project.code}
                  </a>
                </li>
              ) : null}
            </ul>
          ) : null}
        </header>
      </div>

      <section aria-labelledby="project-facts" className="section page mt-6">
        <h2 id="project-facts" className="sr-only">
          {project.title}
        </h2>
        <dl className="facts lg:col-start-2">
          <div>
            <dt>{t.project.role}</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>{t.project.when}</dt>
            <dd>{formatRange(project.start, project.end, locale)}</dd>
          </div>
          <div>
            <dt>{t.builtWith}</dt>
            <dd>{stack.map((item) => item.name).join(", ")}</dd>
          </div>
          <div>
            <dt>{t.project.outcome}</dt>
            <dd>{project.outcome}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="project-work" className="section page">
        <h2 id="project-work">{t.project.work}</h2>
        <article className="writeup">
          <MDXRemote source={project.body} components={mdxComponents} />
        </article>
      </section>

      {diagram ? (
        <section aria-labelledby="project-structure" className="section page">
          <h2 id="project-structure">{t.project.structure}</h2>
          <Flow diagram={diagram} />
        </section>
      ) : null}
    </main>
  );
}
