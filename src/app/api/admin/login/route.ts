import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE,
  createAdminSessionCookieValue,
  sessionMaxAgeSeconds,
} from "@/lib/auth/session";
import { clientIp, isSameOrigin } from "@/lib/auth/security";
import { checkRateLimit, resetRateLimit } from "@/lib/auth/rate-limit";
import { serverEnv } from "@/lib/env";

const bodySchema = z.object({
  password: z.string().min(1).max(200),
});

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function passwordsMatch(input: string, expected: string): boolean {
  const inputHash = createHash("sha256").update(input).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(inputHash, expectedHash);
}

function rateLimitKey(request: Request): string {
  return `login:${clientIp(request)}`;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "طلب غير مصرح به." },
      { status: 403 },
    );
  }

  const key = rateLimitKey(request);
  const limit = await checkRateLimit({
    key,
    limit: MAX_ATTEMPTS,
    windowMs: WINDOW_MS,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "محاولات كثيرة، جرّب بعد شوية." },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
        },
      },
    );
  }

  let password: string;
  try {
    const json = await request.json();
    password = bodySchema.parse(json).password;
  } catch {
    return NextResponse.json(
      { ok: false, error: "طلب غير صالح." },
      { status: 400 },
    );
  }

  let expected: string;
  try {
    expected = serverEnv.dashboardPassword;
  } catch {
    return NextResponse.json(
      { ok: false, error: "الداشبورد مش متظبط على السيرفر." },
      { status: 500 },
    );
  }

  if (!passwordsMatch(password, expected)) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return NextResponse.json(
      { ok: false, error: "كلمة المرور غير صحيحة." },
      { status: 401 },
    );
  }

  await resetRateLimit(key);

  let cookieValue: string;
  try {
    cookieValue = createAdminSessionCookieValue();
  } catch {
    console.error("[smarty] failed to create admin session cookie");
    return NextResponse.json(
      { ok: false, error: "إعدادات الجلسة ناقصة." },
      { status: 500 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_COOKIE,
    value: cookieValue,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: sessionMaxAgeSeconds(),
  });
  return response;
}
