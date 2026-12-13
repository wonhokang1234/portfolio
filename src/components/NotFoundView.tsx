"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Nav } from "@/components/nav/Nav";
import { getDictionary } from "@/i18n/dictionary";
import { DEFAULT_LOCALE, isLocale, localePath } from "@/i18n/locale";

/** The not-found page is not told its language, so it reads it from the address. */
export function NotFoundView() {
  const params = useParams<{ locale?: string }>();
  const locale = isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getDictionary(locale).notFound;
  return (
    <>
      <title>{t.title}</title>
      <Nav locale={locale} />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col justify-center pb-24 pt-28">
        <div className="page">
          <h1 className="text-[clamp(1.75rem,4vw,2.4rem)] font-medium tracking-[-0.02em]">{t.title}</h1>
          <p className="mt-3 max-w-[32rem] text-slate">{t.body}</p>
          <p className="mt-6">
            <Link href={localePath(locale, "/")} className="link">
              {t.home}
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
