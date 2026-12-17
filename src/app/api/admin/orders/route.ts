import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth/session";
import { listOrders } from "@/lib/orders/store";

export const runtime = "nodejs";

export async function GET() {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const items = await listOrders();
    return NextResponse.json({ ok: true, items });
  } catch (error) {
    console.error("[smarty] list orders failed", error);
    return NextResponse.json(
      { ok: false, error: "تعذر تحميل الطلبات." },
      { status: 500 },
    );
  }
}
