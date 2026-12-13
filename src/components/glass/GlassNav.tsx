import Link from "next/link";
import { getProfile } from "@/content/profile";
import { LanguageSwitch } from "@/i18n/LanguageSwitch";
import { getDictionary } from "@/i18n/dictionary";
import { type Locale, localePath } from "@/i18n/locale";
import { NavBehavior } from "./NavBehavior";

const sections = ["about", "projects", "stack", "experience", "contact"] as const;

/**
 * The navigation on every page but the resume: the name, the sections and
 * the actions, each its own piece of glass. All of it is plain links; the
 * moving parts (the bead on the current section, the clear state at the top
 * of the page) are added by NavBehavior.
 */
export function GlassNav({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const profile = getProfile(locale);
  const other = t.switchTo.lang as Locale;
  const current = (
    <span className="nav-lang-on" aria-current="true">
      {t.language.current}
    </span>
  );
  const swap = <LanguageSwitch to={other} short={t.switchTo.short} long={t.switchTo.long} className="nav-lang-off" />;

  return (
    <header className="site-nav" data-nav>
      <NavBehavior />
      <nav aria-label={t.nav.label}>
        <Link href={localePath(locale, "/")} className="nav-island nav-mark">
          <span aria-hidden="true" className="nav-seed" />
          {profile.name}
        </Link>
        <div className="nav-right">
          <ul className="nav-island nav-links" data-nav-links>
            <li aria-hidden="true" className="contents">
              <span className="nav-bead" data-nav-bead />
            </li>
            {sections.map((id) => (
              <li key={id}>
                <Link href={localePath(locale, `/#${id}`)} className="nav-link" data-nav-link={id}>
                  {t.nav[id]}
                </Link>
              </li>
            ))}
          </ul>
          <div className="nav-island nav-actions">
            {/* both languages keep their place, so the switch reads the same on either site */}
            <div className="nav-lang" role="group" aria-label={t.language.label}>
              {locale === "en" ? current : swap}
              {locale === "en" ? swap : current}
            </div>
            <Link href={localePath(locale, "/resume")} className="button button-ink nav-resume">
              {t.nav.resume}
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
