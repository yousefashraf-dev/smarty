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
    const orders = await listOrders();
    const counts = { total: orders.length, new: 0, confirmed: 0, paid: 0, shipped: 0 };
    for (const order of orders) {
      if (order.status === "new") counts.new += 1;
      else if (order.status === "confirmed") counts.confirmed += 1;
      else if (order.status === "paid") counts.paid += 1;
      else if (order.status === "shipped") counts.shipped += 1;
    }
    return NextResponse.json({ ok: true, counts });
  } catch (error) {
    console.error("[smarty] orders summary failed", error);
    return NextResponse.json(
      { ok: false, error: "تعذر تحميل ملخص الطلبات." },
      { status: 500 },
    );
  }
}
