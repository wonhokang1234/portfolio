import Link from "next/link";
import { getProfile } from "@/content/profile";
import { LanguageSwitch } from "@/i18n/LanguageSwitch";
import { getDictionary } from "@/i18n/dictionary";
import { type Locale, localePath } from "@/i18n/locale";
import { NavBehavior } from "./NavBehavior";

const sections = ["about", "projects", "stack", "experience", "contact"] as const;

/**
 * The navigation on every page but the resume: the name, the sections, the
 * language and the resume, as plain words. NavBehavior marks the section on
 * screen; the links work without it.
 */
export function Nav({ locale }: { locale: Locale }) {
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
    <header className="site-nav" data-nav data-top="">
      <NavBehavior />
      <nav aria-label={t.nav.label} className="page">
        <Link href={localePath(locale, "/")} className="font-medium">
          {profile.name}
        </Link>
        <div className="nav-side">
          <ul className="nav-links">
            {sections.map((id) => (
              <li key={id}>
                <Link href={localePath(locale, `/#${id}`)} className="nav-link" data-nav-link={id}>
                  {t.nav[id]}
                </Link>
              </li>
            ))}
          </ul>
          {/* both languages keep their place, so the switch reads the same on either site */}
          <div className="nav-lang" role="group" aria-label={t.language.label}>
            {locale === "en" ? current : swap}
            <span aria-hidden="true">/</span>
            {locale === "en" ? swap : current}
          </div>
          <Link href={localePath(locale, "/resume")} className="link">
            {t.nav.resume}
          </Link>
        </div>
      </nav>
    </header>
  );
}
