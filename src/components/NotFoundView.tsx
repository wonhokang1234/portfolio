"use client";

import { useParams } from "next/navigation";
import { ButtonLink } from "@/components/glass/ButtonLink";
import { GlassNav } from "@/components/glass/GlassNav";
import { GlassPanel } from "@/components/glass/GlassPanel";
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
      <GlassNav locale={locale} />
      <main id="main" tabIndex={-1} className="flex flex-1 items-center justify-center px-5 pb-24 pt-28">
        <GlassPanel className="w-full max-w-lg p-8 text-center sm:p-12">
          <h1 className="text-4xl font-semibold">{t.title}</h1>
          <p className="mt-4 text-lg">{t.body}</p>
          <div className="mt-8 flex justify-center">
            <ButtonLink href={localePath(locale, "/")}>{t.home}</ButtonLink>
          </div>
        </GlassPanel>
      </main>
    </>
  );
}
