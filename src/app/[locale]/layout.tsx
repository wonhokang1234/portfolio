import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans, Noto_Sans_KR } from "next/font/google";
import { notFound } from "next/navigation";
import { GlassLight } from "@/components/glass/GlassLight";
import { getProfile } from "@/content/profile";
import { sampleContentFiles } from "@/content/sample";
import { resolveSiteUrl } from "@/content/site";
import { getDictionary } from "@/i18n/dictionary";
import { LOCALES, isLocale } from "@/i18n/locale";
import { OrbLayer } from "@/orb/OrbLayer";
import { SplashProvider } from "@/splash/SplashProvider";
import "../globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});
const text = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});
// Hangul for both roles. It is large, so the browser fetches only the slices a page uses.
const korean = Noto_Sans_KR({
  variable: "--font-korean",
  display: "swap",
  preload: false,
});

const siteUrl = resolveSiteUrl(process.env);
// while placeholder content is in place, search engines are asked to stay away
const hasSamples = sampleContentFiles().length > 0;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const profile = getProfile(locale);
  const title = getDictionary(locale).siteTitle(profile.name);
  return {
    metadataBase: new URL(siteUrl),
    robots: hasSamples ? { index: false, follow: false } : undefined,
    title: { default: title, template: `%s | ${profile.name}` },
    description: profile.headline,
    // tells search engines the two languages are the same page
    alternates: { languages: { en: "/en", ko: "/ko", "x-default": "/en" } },
    openGraph: { title, description: profile.headline, type: "website", locale: locale === "ko" ? "ko_KR" : "en_US" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);

  return (
    <html
      lang={locale}
      // lets Next.js jump to the top on page changes while in-page links still scroll smoothly
      data-scroll-behavior="smooth"
      className={`${display.variable} ${text.variable} ${korean.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <a href="#main" className="skip-link">
          {dictionary.skip}
        </a>
        <OrbLayer />
        <GlassLight />
        <SplashProvider>
          <div id="content" className="relative z-10 flex min-h-screen flex-col">
            {children}
          </div>
        </SplashProvider>
      </body>
    </html>
  );
}
