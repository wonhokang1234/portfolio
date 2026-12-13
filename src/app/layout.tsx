import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { GlassLight } from "@/components/glass/GlassLight";
import { profile } from "@/content/profile";
import { OrbLayer } from "@/orb/OrbLayer";
import { SplashProvider } from "@/splash/SplashProvider";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], display: "swap" });
const text = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${profile.name}: portfolio and resume`, template: `%s | ${profile.name}` },
  description: profile.headline,
  openGraph: {
    title: `${profile.name}: portfolio and resume`,
    description: profile.headline,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} h-full antialiased`}>
      <body className="min-h-full">
        <a href="#content" className="skip-link">
          Skip to content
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
