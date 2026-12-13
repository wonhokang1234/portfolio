import type { Profile } from "@/content/types";
import { type Locale, localePath } from "@/i18n/locale";

/** Each part settles a beat after the one before it. See `.settle` in globals.css. */
const step = (n: number) => ({ "--settle-step": n }) as React.CSSProperties;

/**
 * The first screen: the name, said quietly, then one sentence about the work
 * and the ways to get in touch. The bubble has the right half to itself, and
 * a handwritten note says what it is.
 */
export function Hero({
  profile,
  locale,
  t,
}: {
  profile: Profile;
  locale: Locale;
  t: { note: string; email: string; resume: string };
}) {
  return (
    <section id="hero" data-section className="relative flex min-h-svh flex-col justify-end pb-12 pt-24 lg:min-h-[86svh] lg:justify-center lg:pb-0">
      <div className="page">
        <h1 className="settle text-slate">{profile.name}</h1>
        <p
          className="settle mt-3 max-w-[35rem] text-[clamp(1.55rem,3.1vw,2.2rem)] font-medium leading-[1.24] tracking-[-0.02em] lang-ko:leading-[1.4]"
          style={step(1)}
        >
          {profile.headline}
        </p>
        <ul className="settle mt-8 flex flex-wrap gap-x-6 gap-y-2" style={step(2)}>
          <li>
            <a href={`mailto:${profile.email}`} className="link">
              {t.email}
            </a>
          </li>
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
              {t.resume}
            </a>
          </li>
        </ul>
      </div>
      {/* decoration: it explains the bubble to people who can see it */}
      <p aria-hidden="true" className="orb-note hand settle" style={step(5)}>
        <svg viewBox="0 0 54 54" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M50 6C34 5 17 14 9 44" />
          <path d="M3.5 33.5 9 44.5l9-7.5" />
        </svg>
        {t.note}
      </p>
    </section>
  );
}
