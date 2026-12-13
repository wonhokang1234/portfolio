import { ButtonLink } from "@/components/glass/ButtonLink";
import { GlassPanel } from "@/components/glass/GlassPanel";
import type { Profile } from "@/content/types";
import { type Locale, localePath } from "@/i18n/locale";

/** The last section. The orb comes to rest behind this panel, at its fullest. */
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
      aria-labelledby="contact-title"
      className="flex min-h-svh flex-col px-5 pb-8 pt-24 sm:px-8"
    >
      <div className="flex flex-1 items-center">
        <GlassPanel className="mx-auto w-full max-w-2xl p-8 text-center sm:p-14">
          <h2 id="contact-title" className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
            {title}
          </h2>
          <p className="mt-5 text-lg">{lead}</p>
          {/* the address is the point of this panel, so it is the largest thing after the title */}
          <a
            href={`mailto:${profile.email}`}
            className="mt-2 inline-block max-w-full font-display text-[clamp(1.375rem,5.4vw,2rem)] font-semibold tracking-[-0.02em] break-words text-focus underline decoration-focus/30 decoration-2 underline-offset-[0.2em] transition-colors duration-200 hover:decoration-focus"
          >
            {profile.email}
          </a>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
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
        </GlassPanel>
      </div>
      {/* the sign-off: who made this and with what, which is itself part of the pitch */}
      <footer className="mx-auto flex w-full max-w-5xl flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pt-10 text-sm text-slate">
        <p>{credit}</p>
        <a href="#content" className="underline decoration-slate/40 hover:decoration-slate">
          {topLabel}
        </a>
      </footer>
    </section>
  );
}
