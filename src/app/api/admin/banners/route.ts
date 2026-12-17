import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth/session";
import { isSameOrigin, safeErrorMessage } from "@/lib/auth/security";
import { createBanner, listBanners } from "@/lib/banners/store";
import { bannerInputSchema } from "@/schemas/content";

export async function GET() {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const items = await listBanners();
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
    const input = bannerInputSchema.parse(json);
    const banner = await createBanner(input);
    return NextResponse.json({ ok: true, id: banner.id });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: safeErrorMessage(error, "Invalid banner") },
      { status: 400 },
    );
  }
}
