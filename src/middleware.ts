import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

const intlMiddleware = createMiddleware(routing);

const DASHBOARD_SESSION_COOKIE = "__smarty_admin";

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    return NextResponse.redirect(new URL("/en", request.url));
  }

  // The dashboard lives outside the locale-prefixed site (brief: /dashboard).
  // Phase 5 adds full session + custom-claim verification in server layouts;
  // here we only do a cheap cookie-presence gate and never touch Admin SDK.
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const isLoginRoute = pathname.startsWith("/dashboard/login");
    const hasSessionCookie = request.cookies.has(DASHBOARD_SESSION_COOKIE);

    if (!isLoginRoute && !hasSessionCookie) {
      const loginUrl = new URL("/dashboard/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next({ request });
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
