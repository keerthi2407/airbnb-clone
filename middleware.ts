import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isSupportedLocale,
  type AppLocale,
} from "@/i18n/config";

function detectLocale(request: NextRequest): AppLocale {
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isSupportedLocale(cookieLocale)) {
    return cookieLocale;
  }

  const acceptLang = request.headers.get("accept-language") || "";
  const preferred = acceptLang
    .split(",")
    .map((part) => part.split(";")[0]?.trim().toLowerCase().slice(0, 2))
    .find((code) => isSupportedLocale(code));

  return preferred && isSupportedLocale(preferred) ? preferred : DEFAULT_LOCALE;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes (including NextAuth), Next internals, and static files
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Support optional /en/... or /hi/... URL prefixes while preserving clean paths
  const segments = pathname.split("/");
  const maybeLocale = segments[1];

  if (isSupportedLocale(maybeLocale)) {
    const strippedPath = "/" + segments.slice(2).join("/");
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = strippedPath === "/" ? "/" : strippedPath.replace(/\/+$/, "") || "/";

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-next-intl-locale", maybeLocale);

    const response = NextResponse.rewrite(targetUrl, {
      request: { headers: requestHeaders },
    });
    response.cookies.set(LOCALE_COOKIE, maybeLocale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  const locale = detectLocale(request);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-next-intl-locale", locale);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
