import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getExperience } from "@/content/experience";
import { formatRange } from "@/content/format";
import { getProfile } from "@/content/profile";
import { getProjects } from "@/content/projects";
import { getStackGroups } from "@/content/stack";
import type { ExperienceEntry } from "@/content/types";
import { LanguageSwitch } from "@/i18n/LanguageSwitch";
import { getDictionary } from "@/i18n/dictionary";
import { type Locale, isLocale, localePath } from "@/i18n/locale";
import { HideOrb } from "./HideOrb";
import { PrintButton } from "./PrintButton";
import "./resume.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/resume">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const profile = getProfile(locale);
  const t = getDictionary(locale).resume;
  return {
    title: t.title,
    description: t.description(profile.name, profile.headline),
    alternates: { languages: { en: "/en/resume", ko: "/ko/resume", "x-default": "/en/resume" } },
  };
}

function Entries({ entries, locale }: { entries: ExperienceEntry[]; locale: Locale }) {
  return (
    <ul className="space-y-5">
      {entries.map((entry) => (
        <li key={`${entry.org}-${entry.start}`} className="entry">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="font-sans text-lg font-semibold tracking-normal">
              {entry.title}, {entry.org}
            </h3>
            <p className="text-sm text-slate">{formatRange(entry.start, entry.end, locale)}</p>
          </div>
          {entry.points.length > 0 ? (
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {entry.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export default async function ResumePage({ params }: PageProps<"/[locale]/resume">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const t = dictionary.resume;
  const profile = getProfile(locale);
  const experience = getExperience(locale);
  // a supplied PDF (public/resume-en.pdf, public/resume-ko.pdf) is offered as a download; without one the page prints itself
  const pdf = `resume-${locale}.pdf`;
  const hasPdf = fs.existsSync(path.join(process.cwd(), "public", pdf));
  const projects = getProjects(locale);
  const contacts = [
    { label: profile.email, href: `mailto:${profile.email}` },
    ...(profile.links.github ? [{ label: profile.links.github.replace(/^https?:\/\//, ""), href: profile.links.github }] : []),
    ...(profile.links.linkedin
      ? [{ label: profile.links.linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: profile.links.linkedin }]
      : []),
  ];

  return (
    <main id="main" tabIndex={-1} className="resume flex-1 px-5 py-10 sm:px-8">
      <HideOrb />
      <div className="mx-auto w-full max-w-[46rem]">
        <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link href={localePath(locale, "/")} className="text-focus underline">
              {t.back}
            </Link>
            <LanguageSwitch
              to={dictionary.switchTo.lang as Locale}
              short={dictionary.switchTo.short}
              long={dictionary.switchTo.long}
              className="text-focus underline"
            />
          </div>
          {hasPdf ? (
            <a
              href={`/${pdf}`}
              download
              className="inline-flex min-h-11 items-center rounded-full bg-ink px-6 py-2.5 font-medium text-white hover:bg-[#24304d]"
            >
              {t.download}
            </a>
          ) : (
            <PrintButton label={t.print} />
          )}
        </div>

        <header>
          <h1 className="text-4xl font-semibold sm:text-5xl">{profile.name}</h1>
          <p className="mt-2 text-lg">{profile.headline}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {contacts.map((contact) => (
              <li key={contact.href}>
                <a href={contact.href} className="underline">
                  {contact.label}
                </a>
              </li>
            ))}
          </ul>
        </header>

        <section aria-labelledby="resume-about">
          <h2 id="resume-about">{t.about}</h2>
          <p>{profile.about}</p>
        </section>

        <section aria-labelledby="resume-experience">
          <h2 id="resume-experience">{t.experience}</h2>
          <Entries entries={experience.filter((entry) => entry.kind === "work")} locale={locale} />
        </section>

        <section aria-labelledby="resume-education">
          <h2 id="resume-education">{t.education}</h2>
          <Entries entries={experience.filter((entry) => entry.kind === "education")} locale={locale} />
        </section>

        <section aria-labelledby="resume-projects">
          <h2 id="resume-projects">{t.projects}</h2>
          <ul className="space-y-4">
            {projects.map((project) => (
              <li key={project.slug} className="entry">
                <h3 className="font-sans text-lg font-semibold tracking-normal">{project.title}</h3>
                <p>{project.summary}</p>
                <p className="text-sm text-slate">{project.stack.map((item) => item.name).join(", ")}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="resume-stack">
          <h2 id="resume-stack">{t.stack}</h2>
          <dl className="space-y-1.5">
            {getStackGroups(locale).map((group) => (
              <div key={group.id} className="grid gap-x-4 sm:grid-cols-[12rem_1fr]">
                <dt className="font-semibold">{group.label}</dt>
                <dd>{group.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
