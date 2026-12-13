import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ButtonLink } from "@/components/glass/ButtonLink";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { mdxComponents } from "@/components/mdx";
import { getProject, getProjects } from "@/content/projects";
import { STACK_GROUP_ORDER } from "@/content/types";
import { OrbTint } from "./OrbTint";

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return { title: "Page not found" };
  return {
    title: project.title,
    description: project.summary,
    openGraph: { title: project.title, description: project.summary },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();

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
            href="/#projects"
            className="text-focus underline decoration-focus/40 decoration-1 transition-colors duration-200 hover:decoration-focus"
          >
            Back to projects
          </Link>

          <header className="mt-6">
            <h1 className="text-[clamp(2.5rem,7vw,4.5rem)] font-semibold tracking-[-0.035em]">{project.title}</h1>
            <p className="mt-4 max-w-[38rem] text-xl leading-snug sm:text-[1.375rem]">{project.summary}</p>
            {project.links.live || project.links.code ? (
              <div className="mt-6 flex flex-wrap gap-3">
                {project.links.live ? <ButtonLink href={project.links.live}>Visit the live site</ButtonLink> : null}
                {project.links.code ? (
                  <ButtonLink href={project.links.code} variant="ghost">
                    Read the code
                  </ButtonLink>
                ) : null}
              </div>
            ) : null}
          </header>

          <GlassPanel className="mt-10 p-6 sm:p-8">
            <dl className="grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="font-display text-lg font-semibold">My role</dt>
                <dd className="mt-1 text-slate">{project.role}</dd>
              </div>
              <div>
                <dt className="font-display text-lg font-semibold">Outcome</dt>
                <dd className="mt-1 text-slate">{project.outcome}</dd>
              </div>
            </dl>
          </GlassPanel>

          <GlassPanel as="article" className="mt-6 p-6 sm:p-8">
            <MDXRemote source={project.body} components={mdxComponents} />
          </GlassPanel>

          <GlassPanel as="section" className="mt-6 p-6 sm:p-8">
            <h2 className="mb-5 text-3xl font-semibold">Built with</h2>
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
