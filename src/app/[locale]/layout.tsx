import type { Metadata } from "next";
import { Caveat, IBM_Plex_Sans_KR, Mona_Sans, Nanum_Pen_Script } from "next/font/google";
import { notFound } from "next/navigation";
import { getProfile } from "@/content/profile";
import { sampleContentFiles } from "@/content/sample";
import { resolveSiteUrl } from "@/content/site";
import { getDictionary } from "@/i18n/dictionary";
import { LOCALES, isLocale } from "@/i18n/locale";
import { OrbLayer } from "@/orb/OrbLayer";
import { SplashProvider } from "@/splash/SplashProvider";
import "../globals.css";

// One family for Latin text, at its regular width.
const latin = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  display: "swap",
});

// Hangul. It is large, so the browser fetches only the slices a page uses.
const korean = IBM_Plex_Sans_KR({
  variable: "--font-korean",
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
});

// Handwriting, for the few margin notes. Not preloaded: the notes can arrive a moment late.
const hand = Caveat({
  variable: "--font-hand-latin",
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
  preload: false,
});

const handKorean = Nanum_Pen_Script({
  variable: "--font-hand-korean",
  weight: ["400"],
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
      className={`${latin.variable} ${korean.variable} ${hand.variable} ${handKorean.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <a href="#main" className="skip-link">
          {dictionary.skip}
        </a>
        <OrbLayer />
        <SplashProvider>
          <div id="content" className="relative z-10 flex min-h-screen flex-col">
            {children}
          </div>
        </SplashProvider>
      </body>
    </html>
  );
}
