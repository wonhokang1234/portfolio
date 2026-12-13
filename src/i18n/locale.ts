export const LOCALES = ["en", "ko"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
/** The cookie that remembers a language the visitor picked themselves. */
export const LOCALE_COOKIE = "locale";

export function isLocale(value: string | undefined | null): value is Locale {
  return LOCALES.includes(value as Locale);
}

/**
 * Which language a first-time visitor sees. A language they picked earlier
 * wins. Otherwise their country decides: South Korea gets Korean, everywhere
 * else English. Only when the country is unknown (local development, or a
 * host that does not report it) does the browser's language decide.
 */
export function pickLocale(input: { chosen?: string | null; country?: string | null; acceptLanguage?: string | null }): Locale {
  if (isLocale(input.chosen)) return input.chosen;
  if (input.country) return input.country.toUpperCase() === "KR" ? "ko" : "en";
  const first = input.acceptLanguage?.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("ko") ? "ko" : DEFAULT_LOCALE;
}

/** A path inside the site, such as "/resume" or "/#projects", in the given language. */
export function localePath(locale: Locale, path: string): string {
  const [pathname, hash] = path.split("#");
  const base = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  return hash === undefined ? base : `${base}#${hash}`;
}

/** The address of the same page in another language. */
export function swapLocale(pathname: string, to: Locale): string {
  const [, first, ...rest] = pathname.split("/");
  const tail = isLocale(first) ? rest : [first, ...rest].filter(Boolean);
  return [`/${to}`, ...tail].join("/");
}
