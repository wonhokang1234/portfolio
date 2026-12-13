"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALE_COOKIE, type Locale, swapLocale } from "./locale";

/**
 * A link to the same page in the other language. Choosing it is remembered,
 * so the visitor's own choice wins over the guess from their country.
 */
export function LanguageSwitch({
  to,
  short,
  long,
  className,
}: {
  to: Locale;
  short: string;
  long: string;
  className?: string;
}) {
  const pathname = usePathname();
  return (
    <Link
      href={swapLocale(pathname, to)}
      hrefLang={to}
      lang={to}
      aria-label={long}
      title={long}
      data-language-switch
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${to}; path=/; max-age=31536000; samesite=lax`;
      }}
      className={className}
    >
      {short}
    </Link>
  );
}
