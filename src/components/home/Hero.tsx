import { ButtonLink } from "@/components/glass/ButtonLink";
import type { Profile } from "@/content/types";
import { type Locale, localePath } from "@/i18n/locale";

/** Each part settles a beat after the one before it. See `.settle` in globals.css. */
const step = (n: number) => ({ "--settle-step": n }) as React.CSSProperties;

export function Hero({ profile, locale, t }: { profile: Profile; locale: Locale; t: { projects: string; resume: string } }) {
  return (
    <section id="hero" data-section className="flex min-h-svh items-center px-5 pb-16 pt-28 sm:px-8">
      <div className="mx-auto w-full max-w-5xl">
        {/* The name is free to run past the text column and across the orb: the two are one thing. */}
        <h1 className="settle text-[clamp(3.25rem,10.5vw,8.25rem)] font-semibold leading-[0.92] tracking-[-0.04em]">
          {profile.name}
        </h1>
        <p className="settle mt-7 max-w-[30rem] text-xl leading-snug sm:text-2xl" style={step(1)}>
          {profile.headline}
        </p>
        <div className="settle mt-10 flex flex-wrap gap-3" style={step(2)}>
          <ButtonLink href={localePath(locale, "/#projects")}>{t.projects}</ButtonLink>
          <ButtonLink href={localePath(locale, "/resume")} variant="ghost">
            {t.resume}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
