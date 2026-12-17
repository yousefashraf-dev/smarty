import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth/session";
import { isSameOrigin, safeErrorMessage } from "@/lib/auth/security";
import { deleteBanner, getBanner, updateBanner } from "@/lib/banners/store";
import { removeImage } from "@/lib/storage";
import { bannerInputSchema } from "@/schemas/content";

type Ctx = { params: Promise<{ id: string }> };

function publicIdOf(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const id = (value as { publicId?: unknown }).publicId;
  return typeof id === "string" && id.length > 0 ? id : null;
}

async function cleanupImage(publicId: string | null) {
  if (!publicId) return;
  try {
    await removeImage(publicId);
  } catch (error) {
    console.error("Cloudinary cleanup failed", error);
  }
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
    const before = await getBanner(id);
    if (!before) {
      return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    }

    const json = await request.json();
    const input = bannerInputSchema.partial().parse(json);
    await updateBanner(id, input);

    if (input.image !== undefined) {
      await cleanupImage(
        publicIdOf(before.image) !== publicIdOf(input.image)
          ? publicIdOf(before.image)
          : null,
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: safeErrorMessage(error, "Invalid banner") },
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
    const removed = await deleteBanner(id);
    if (!removed) {
      return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    }
    await cleanupImage(publicIdOf(removed.image));

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: safeErrorMessage(error, "Delete failed") },
      { status: 400 },
    );
  }
}
