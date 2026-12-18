import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminSession } from "@/lib/auth/session";
import { isSameOrigin, safeErrorMessage } from "@/lib/auth/security";
import { createProduct, listProducts } from "@/lib/products/store";
import { prepareProductPayload } from "@/lib/products/prepare";
import { productInputSchema } from "@/schemas/product";

function revalidateCatalogue(slug?: string) {
  revalidatePath("/");
  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/ar/shop");
  revalidatePath("/en/shop");
  revalidatePath("/ar/brands");
  revalidatePath("/en/brands");
  if (slug) {
    revalidatePath(`/ar/product/${slug}`);
    revalidatePath(`/en/product/${slug}`);
  }
}

export async function GET() {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const items = await listProducts();
  return NextResponse.json({ ok: true, items });
}

export async function POST(request: Request) {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const json = await request.json();
    const input = productInputSchema.parse(prepareProductPayload(json));
    const product = await createProduct(input);
    revalidateCatalogue(product.slug);
    return NextResponse.json({ ok: true, id: product.id, product });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: safeErrorMessage(error, "Invalid product") },
      { status: 400 },
    );
  }
}
