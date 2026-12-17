import "server-only";
import { ZodError } from "zod";

/**
 * Returns a safe message for API responses: Zod validation messages are shown
 * to the admin, while unexpected internal errors are logged server-side only.
 */
export function safeErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ZodError) {
    return error.issues[0]?.message ?? fallback;
  }
  console.error("[smarty] admin api error:", error);
  return fallback;
}

/**
 * Best-effort client IP extraction. On Vercel `x-real-ip` /
 * `x-vercel-forwarded-for` are populated by the platform; fall back to the
 * first `x-forwarded-for` hop for other deployments.
 */
export function clientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const vercelForwarded = request.headers
    .get("x-vercel-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  if (vercelForwarded) return vercelForwarded;

  const forwarded = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  if (forwarded) return forwarded;

  return "local";
}

/**
 * CSRF / cross-site request guard for state-changing admin routes.
 * Browsers always send `Origin` on cross-origin POST/PATCH/PUT/DELETE
 * requests and send `Sec-Fetch-Site` on modern browsers.
 */
export function isSameOrigin(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const originHost = new URL(origin).host;
    const requestHost =
      request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
      request.headers.get("host") ||
      new URL(request.url).host;
    return originHost === requestHost;
  } catch {
    return false;
  }
}
