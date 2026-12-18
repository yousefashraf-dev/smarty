import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminSession } from "@/lib/auth/session";
import { isSameOrigin, safeErrorMessage } from "@/lib/auth/security";
import {
  deleteProduct,
  getProduct,
  toProductInput,
  updateProduct,
} from "@/lib/products/store";
import { removeImage } from "@/lib/storage";
import { prepareProductPayload } from "@/lib/products/prepare";
import { productInputSchema } from "@/schemas/product";
import type { Product } from "@/types/models";

type Ctx = { params: Promise<{ id: string }> };

function imageIds(product: Product | null): string[] {
  if (!product) return [];
  const values = [
    ...product.images.map((image) => image.publicId),
    ...product.variants.flatMap((variant) =>
      variant.images.map((image) => image.publicId),
    ),
    ...(product.featureSections ?? []).map((section) => section.image?.publicId),
  ];
  return [...new Set(values.filter((value): value is string => Boolean(value)))];
}

async function cleanupImages(ids: string[]) {
  await Promise.all(
    ids.map(async (id) => {
      try {
        await removeImage(id);
      } catch (error) {
        console.error("Cloudinary cleanup failed", id, error);
      }
    }),
  );
}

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

export async function GET(_request: Request, { params }: Ctx) {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, product });
}

export async function PATCH(request: Request, { params }: Ctx) {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const before = await getProduct(id);
    if (!before) {
      return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    }

    const json = await request.json();
    const input = productInputSchema.parse(
      prepareProductPayload({
        ...toProductInput(before),
        ...(json && typeof json === "object" ? json : {}),
      }),
    );
    const product = await updateProduct(id, input);

    const beforeIds = new Set(imageIds(before));
    const afterIds = new Set(imageIds(product));
    const removed = [...beforeIds].filter((value) => !afterIds.has(value));
    await cleanupImages(removed);

    revalidateCatalogue(product.slug);
    revalidateCatalogue(before.slug);
    return NextResponse.json({ ok: true, product });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: safeErrorMessage(error, "Invalid product") },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request, { params }: Ctx) {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const removed = await deleteProduct(id);
    if (!removed) {
      return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    }
    await cleanupImages(imageIds(removed));
    revalidateCatalogue(removed.slug);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: safeErrorMessage(error, "Delete failed") },
      { status: 400 },
    );
  }
}
