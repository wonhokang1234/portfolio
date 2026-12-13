import { Nav } from "@/components/nav/Nav";
import { isLocale } from "@/i18n/locale";

/** Pages that carry the navigation bar. The resume page does not. */
export default async function SiteLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return (
    <>
      {isLocale(locale) ? <Nav locale={locale} /> : null}
      {children}
    </>
  );
}
