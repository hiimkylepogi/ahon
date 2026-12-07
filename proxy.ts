import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE } from "@/lib/i18n";

// Language routing. Pages live under app/[lang]/:
//   /en/...  English, served as is
//   /...     Taglish, rewritten to /fil/... (the URL stays without a prefix)
// If someone chose English before (cookie), unprefixed links send them to the English page.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/en" || pathname.startsWith("/en/")) return;

  // /fil/... is internal; send people to the clean URL.
  if (pathname === "/fil" || pathname.startsWith("/fil/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(4) || "/";
    return NextResponse.redirect(url);
  }

  if (request.cookies.get(LANG_COOKIE)?.value === "en") {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
    url.search = search;
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/fil${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Pages only: skip Next internals, API routes and files with an extension (favicon, images…).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
