import { ButtonLink } from "@/components/glass/ButtonLink";
import type { Profile } from "@/content/types";
import { type Locale, localePath } from "@/i18n/locale";

/** Each part settles a beat after the one before it. See `.settle` in globals.css. */
const step = (n: number) => ({ "--settle-step": n }) as React.CSSProperties;

/**
 * The first screen. The name is set as large as the screen allows and steps
 * down to the right, one word a line, toward the orb; the one-line pitch and
 * the two ways onward sit low on the other side.
 */
export function Hero({ profile, locale, t }: { profile: Profile; locale: Locale; t: { projects: string; resume: string } }) {
  const words = profile.name.split(" ");
  return (
    <section id="hero" data-section className="flex min-h-svh flex-col justify-end px-5 pb-28 pt-28 sm:px-8 lg:px-12 lg:pb-[max(3.5rem,8svh)]">
      <div className="mx-auto w-full max-w-[90rem] lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-8">
        <h1 className="hero-name settle depth-name lg:col-span-8">
          {words.map((word, index) => (
            <span key={index} className="block">
              {word}
              {index < words.length - 1 ? " " : ""}
            </span>
          ))}
        </h1>
        <div className="depth-lead mt-8 lg:col-span-4 lg:mt-0 lg:pb-[1.4vw]">
          <p className="settle max-w-[26rem] text-xl leading-snug sm:text-[1.375rem]" style={step(1)}>
            {profile.headline}
          </p>
          <div className="settle mt-8 flex flex-wrap gap-3" style={step(2)}>
            <ButtonLink href={localePath(locale, "/#projects")}>{t.projects}</ButtonLink>
            <ButtonLink href={localePath(locale, "/resume")} variant="ghost">
              {t.resume}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
