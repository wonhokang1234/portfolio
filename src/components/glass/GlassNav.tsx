import Link from "next/link";
import { getProfile } from "@/content/profile";
import { LanguageSwitch } from "@/i18n/LanguageSwitch";
import { getDictionary } from "@/i18n/dictionary";
import { type Locale, localePath } from "@/i18n/locale";

const sections = [
  { id: "about", secondary: true },
  { id: "projects", secondary: false },
  { id: "stack", secondary: true },
  { id: "experience", secondary: true },
  { id: "contact", secondary: true },
] as const;

/** The slim bar that stays at the top of every page. Small screens show projects, the language switch and the resume. */
export function GlassNav({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const profile = getProfile(locale);
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3">
      <nav
        aria-label={t.nav.label}
        className="glass pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-2 rounded-full py-2 pl-4 pr-2 sm:gap-4 sm:pl-5"
      >
        {/* a long name stacks into a tight two-line mark on a phone instead of stretching the bar */}
        <Link href={localePath(locale, "/")} className="font-display text-base leading-[1.05] font-semibold tracking-tight sm:text-lg sm:whitespace-nowrap">
          {profile.name}
        </Link>
        <ul className="flex items-center gap-1 text-[0.9rem] sm:text-[0.95rem]">
          {sections.map((section) => (
            <li key={section.id} className={section.secondary ? "hidden md:block" : undefined}>
              <Link href={localePath(locale, `/#${section.id}`)} className="rounded-full px-2 py-2 transition-colors sm:px-3 duration-200 hover:bg-ink/[0.06]">
                {t.nav[section.id]}
              </Link>
            </li>
          ))}
          <li>
            <LanguageSwitch
              to={t.switchTo.lang as Locale}
              short={t.switchTo.short}
              long={t.switchTo.long}
              className="rounded-full px-2 py-2 text-[0.8rem] font-semibold tracking-wide text-slate transition-colors duration-200 hover:bg-ink/[0.06] hover:text-ink sm:px-3"
            />
          </li>
          <li>
            <Link href={localePath(locale, "/resume")} className="button button-ink ml-1 inline-flex rounded-full px-3 py-1.5 whitespace-nowrap sm:px-4">
              {t.nav.resume}
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
