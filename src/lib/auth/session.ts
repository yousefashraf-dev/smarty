import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { serverEnv } from "@/lib/env";

export const ADMIN_COOKIE = "__smarty_admin";
const SESSION_VERSION = 1;

export interface AdminSession {
  admin: true;
}

function signPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function sessionMaxAgeSeconds(): number {
  return serverEnv.dashboardSessionHours * 60 * 60;
}

const MIN_SESSION_SECRET_LENGTH = 32;

export function assertSessionSecretStrength(secret: string): void {
  if (secret.length < MIN_SESSION_SECRET_LENGTH) {
    throw new Error(
      `[smarty] DASHBOARD_SESSION_SECRET is too weak (min ${MIN_SESSION_SECRET_LENGTH} characters).`,
    );
  }
}

export function createAdminSessionCookieValue(now = Date.now()): string {
  assertSessionSecretStrength(serverEnv.dashboardSessionSecret);
  const exp = Math.floor(now / 1000) + sessionMaxAgeSeconds();
  const payload = Buffer.from(
    JSON.stringify({ v: SESSION_VERSION, exp }),
  ).toString("base64url");
  const signature = signPayload(payload, serverEnv.dashboardSessionSecret);
  return `${payload}.${signature}`;
}

export function verifyAdminSessionToken(token: string): AdminSession | null {
  try {
    const secret = serverEnv.dashboardSessionSecret;
    if (secret.length < MIN_SESSION_SECRET_LENGTH) return null;

    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;

    const expected = signPayload(payload, secret);
    const providedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (
      providedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(providedBuffer, expectedBuffer)
    ) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { v?: unknown; exp?: unknown };

    if (decoded.v !== SESSION_VERSION) return null;
    if (typeof decoded.exp !== "number") return null;
    if (decoded.exp <= Math.floor(Date.now() / 1000)) return null;

    return { admin: true };
  } catch {
    return null;
  }
}

export async function verifyAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminSessionToken(token);
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await verifyAdminSession();
  if (!session) redirect("/dashboard/login");
  return session;
}
