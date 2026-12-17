import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminSession } from "@/lib/auth/session";
import { isSameOrigin, safeErrorMessage } from "@/lib/auth/security";
import { duplicateProduct } from "@/lib/products/store";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Ctx) {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const product = await duplicateProduct(id);
    revalidatePath("/ar/shop");
    revalidatePath("/en/shop");
    return NextResponse.json({ ok: true, id: product.id, product });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: safeErrorMessage(error, "Duplicate failed") },
      { status: 400 },
    );
  }
}
