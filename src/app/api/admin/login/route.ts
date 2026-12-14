import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE,
  createAdminSessionCookieValue,
  sessionMaxAgeSeconds,
} from "@/lib/auth/session";
import { serverEnv } from "@/lib/env";

const bodySchema = z.object({
  password: z.string().min(1).max(200),
});

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const attempts = new Map<string, { count: number; resetAt: number }>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

function passwordsMatch(input: string, expected: string): boolean {
  const inputHash = createHash("sha256").update(input).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(inputHash, expectedHash);
}

export async function POST(request: Request) {
  const key = clientKey(request);
  if (isRateLimited(key)) {
    return NextResponse.json(
      { ok: false, error: "محاولات كثيرة، جرّب بعد شوية." },
      { status: 429 },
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

  attempts.delete(key);

  let cookieValue: string;
  try {
    cookieValue = createAdminSessionCookieValue();
  } catch {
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
    sameSite: "lax",
    path: "/",
    maxAge: sessionMaxAgeSeconds(),
  });
  return response;
}
