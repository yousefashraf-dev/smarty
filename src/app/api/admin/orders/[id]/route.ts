import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth/session";
import { isSameOrigin, safeErrorMessage } from "@/lib/auth/security";
import { deleteOrder, updateOrderStatus } from "@/lib/orders/store";
import { orderStatusUpdateSchema } from "@/schemas/order";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const json = await request.json();
    const { status } = orderStatusUpdateSchema.parse(json);
    const order = await updateOrderStatus(id, status);
    if (!order) {
      return NextResponse.json(
        { ok: false, error: "Not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, order });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: safeErrorMessage(error, "Update failed") },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const removed = await deleteOrder(id);
    if (!removed) {
      return NextResponse.json(
        { ok: false, error: "Not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[smarty] delete order failed", error);
    return NextResponse.json(
      { ok: false, error: "Delete failed" },
      { status: 400 },
    );
  }
}
