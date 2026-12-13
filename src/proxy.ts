import { type NextRequest, NextResponse } from "next/server";
import { LOCALE_COOKIE, isLocale, pickLocale } from "@/i18n/locale";

/**
 * Sends an address without a language, such as "/" or "/resume", to its
 * English or Korean version. The visitor's country comes from a header the
 * host adds (two letters, nothing finer), and it is read once here and never
 * stored.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLocale(pathname.split("/")[1])) return;

  const locale = pickLocale({
    chosen: request.cookies.get(LOCALE_COOKIE)?.value,
    country: request.headers.get("x-vercel-ip-country"),
    acceptLanguage: request.headers.get("accept-language"),
  });
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  const response = NextResponse.redirect(url);
  // the answer depends on who is asking, so it must not be reused for someone else
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  // every page address; not Next.js internals and not files such as images
  matcher: ["/((?!_next|.*\\..*).*)"],
};
