import { NextResponse } from "next/server";
import { createOrderInputSchema } from "@/schemas/order";
import { createOrder, OrderError } from "@/lib/orders/store";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { clientIp, isSameOrigin } from "@/lib/auth/security";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 100_000;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "طلب غير مصرح به." },
      { status: 403 },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "حجم الطلب كبير جدًا." },
      { status: 413 },
    );
  }

  const limit = await checkRateLimit({
    key: `order:${clientIp(request)}`,
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "محاولات كثيرة، جرّب بعد شوية." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "طلب غير صالح." },
      { status: 400 },
    );
  }

  const parsed = createOrderInputSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "بيانات الطلب غير مكتملة.",
      },
      { status: 400 },
    );
  }

  try {
    const order = await createOrder(parsed.data);
    return NextResponse.json(
      {
        ok: true,
        orderId: order.id,
        orderNumber: order.orderNumber,
        grandTotal: order.grandTotal,
        currency: order.currency,
        whatsappMessage: order.whatsappMessage,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status },
      );
    }
    console.error("[smarty] create order failed", error);
    return NextResponse.json(
      { ok: false, error: "تعذر حفظ الطلب، جرّب تاني." },
      { status: 500 },
    );
  }
}
