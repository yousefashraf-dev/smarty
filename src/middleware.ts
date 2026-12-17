import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

const intlMiddleware = createMiddleware(routing);

const DASHBOARD_SESSION_COOKIE = "__smarty_admin";
const MIN_SESSION_SECRET_LENGTH = 32;

function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "=",
  );
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function verifyAdminSessionToken(token: string): Promise<boolean> {
  const secret = process.env.DASHBOARD_SESSION_SECRET;
  if (!secret || secret.length < MIN_SESSION_SECRET_LENGTH) return false;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const expected = new Uint8Array(
      await crypto.subtle.sign(
        "HMAC",
        key,
        new TextEncoder().encode(payload),
      ),
    );
    const provided = base64UrlToBytes(signature);
    if (provided.length !== expected.length) return false;

    let diff = 0;
    for (let index = 0; index < expected.length; index += 1) {
      diff |= provided[index]! ^ expected[index]!;
    }
    if (diff !== 0) return false;

    const decoded = JSON.parse(
      new TextDecoder().decode(base64UrlToBytes(payload)),
    ) as { v?: unknown; exp?: unknown };
    if (decoded.v !== 1) return false;
    if (typeof decoded.exp !== "number") return false;
    if (decoded.exp <= Math.floor(Date.now() / 1000)) return false;

    return true;
  } catch {
    return false;
  }
}

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    return NextResponse.redirect(new URL("/en", request.url));
  }

  // The dashboard lives outside the locale-prefixed site (brief: /dashboard).
  // The full HMAC/expiry check runs here as a first gate; pages and API
  // routes still verify the session server-side as defense in depth.
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const isLoginRoute = pathname.startsWith("/dashboard/login");
    const token = request.cookies.get(DASHBOARD_SESSION_COOKIE)?.value;
    const isAuthenticated = token ? await verifyAdminSessionToken(token) : false;

    if (!isLoginRoute && !isAuthenticated) {
      const loginUrl = new URL("/dashboard/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      const response = NextResponse.redirect(loginUrl);
      if (token) response.cookies.delete(DASHBOARD_SESSION_COOKIE);
      return response;
    }

    return NextResponse.next({ request });
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
