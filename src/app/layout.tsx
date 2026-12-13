import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { GlassLight } from "@/components/glass/GlassLight";
import { profile } from "@/content/profile";
import { sampleContentFiles } from "@/content/sample";
import { resolveSiteUrl } from "@/content/site";
import { OrbLayer } from "@/orb/OrbLayer";
import { SplashProvider } from "@/splash/SplashProvider";
import "./globals.css";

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

const siteUrl = resolveSiteUrl(process.env);
// while placeholder content is in place, search engines are asked to stay away
const hasSamples = sampleContentFiles().length > 0;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  robots: hasSamples ? { index: false, follow: false } : undefined,
  title: {
    default: `${profile.name}: portfolio and resume`,
    template: `%s | ${profile.name}`,
  },
  description: profile.headline,
  openGraph: {
    title: `${profile.name}: portfolio and resume`,
    description: profile.headline,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // lets Next.js jump to the top on page changes while in-page links still scroll smoothly
      data-scroll-behavior="smooth"
      className={`${display.variable} ${text.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <OrbLayer />
        <GlassLight />
        <SplashProvider>
          <div
            id="content"
            className="relative z-10 flex min-h-screen flex-col"
          >
            {children}
          </div>
        </SplashProvider>
      </body>
    </html>
  );
}
