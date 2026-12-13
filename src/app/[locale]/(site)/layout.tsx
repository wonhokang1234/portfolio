import { GlassNav } from "@/components/glass/GlassNav";
import { isLocale } from "@/i18n/locale";

/** Pages that carry the glass navigation bar. The resume page does not. */
export default async function SiteLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return (
    <>
      {isLocale(locale) ? <GlassNav locale={locale} /> : null}
      {children}
    </>
  );
}
