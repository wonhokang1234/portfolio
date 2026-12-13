import type { Profile } from "@/content/types";
import { type Locale, localePath } from "@/i18n/locale";

export function Contact({
  profile,
  locale,
  title,
  lead,
  resumeLabel,
  credit,
  topLabel,
}: {
  profile: Profile;
  locale: Locale;
  title: string;
  lead: string;
  resumeLabel: string;
  credit: string;
  topLabel: string;
}) {
  return (
    <>
      <section id="contact" data-section aria-labelledby="contact-title" className="section page">
        <h2 id="contact-title">{title}</h2>
        <div>
          <p className="text-slate">{lead}</p>
          <a href={`mailto:${profile.email}`} className="link mt-1 inline-block max-w-full break-words text-[clamp(1.15rem,4.6vw,1.5rem)] font-medium">
            {profile.email}
          </a>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {profile.links.github ? (
              <li>
                <a href={profile.links.github} className="link">
                  GitHub
                </a>
              </li>
            ) : null}
            {profile.links.linkedin ? (
              <li>
                <a href={profile.links.linkedin} className="link">
                  LinkedIn
                </a>
              </li>
            ) : null}
            <li>
              <a href={localePath(locale, "/resume")} className="link">
                {resumeLabel}
              </a>
            </li>
          </ul>
        </div>
      </section>
      <footer className="page flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-10 pt-16 text-sm text-slate">
        <p>{credit}</p>
        <a href="#content" className="link text-slate!">
          {topLabel}
        </a>
      </footer>
    </>
  );
}
