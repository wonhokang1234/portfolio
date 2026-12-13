import { ButtonLink } from "@/components/glass/ButtonLink";
import type { Profile } from "@/content/types";
import { type Locale, localePath } from "@/i18n/locale";

/**
 * The last section answers the first: the heading is set at the size of the
 * name, and the orb, now carrying every colour, rises from the bottom corner
 * opposite the one it started in. The address and links come forward on glass.
 */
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
    <section
      id="contact"
      data-section
      data-dock-zone
      aria-labelledby="contact-title"
      className="flex min-h-svh flex-col px-5 pb-24 pt-24 sm:px-8 lg:px-12 lg:pb-8 lg:pt-32"
    >
      <div data-depth className="mx-auto grid w-full max-w-[90rem] flex-1 content-center gap-8 lg:grid-cols-12 lg:content-stretch lg:gap-x-8">
        <div className="flex flex-col lg:col-span-6">
          <h2 id="contact-title" className="hero-name hero-name-end">
            {title}
          </h2>
          <div aria-hidden="true" data-orb-dock="0.7" className="orb-well -ml-[3vw] mt-auto w-[min(38vw,56svh)]" />
        </div>
        <div className="lg:col-span-6 lg:self-end lg:pb-6">
          <div className="glass depth-forward rounded-panel p-8 sm:p-12">
            <p className="text-lg">{lead}</p>
            {/* the address is the point of this panel, so it is the largest thing in it */}
            <a
              href={`mailto:${profile.email}`}
              className="mt-2 inline-block max-w-full font-display text-[clamp(1.25rem,5.2vw,2.125rem)] font-semibold tracking-[-0.02em] break-words text-focus underline decoration-focus/30 decoration-2 underline-offset-[0.2em] transition-colors duration-200 hover:decoration-focus lg:text-[clamp(1.25rem,2.25vw,2.125rem)]"
            >
              {profile.email}
            </a>
            <div className="mt-9 flex flex-wrap gap-3">
              {profile.links.github ? (
                <ButtonLink href={profile.links.github} variant="ghost">
                  GitHub
                </ButtonLink>
              ) : null}
              {profile.links.linkedin ? (
                <ButtonLink href={profile.links.linkedin} variant="ghost">
                  LinkedIn
                </ButtonLink>
              ) : null}
              <ButtonLink href={localePath(locale, "/resume")}>{resumeLabel}</ButtonLink>
            </div>
          </div>
        </div>
      </div>
      {/* the sign-off: who made this and with what, which is itself part of the pitch */}
      <footer className="relative mx-auto flex w-full max-w-[90rem] flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pt-10 text-sm text-slate">
        <p>{credit}</p>
        <a href="#content" className="underline decoration-slate/40 hover:decoration-slate">
          {topLabel}
        </a>
      </footer>
    </section>
  );
}
