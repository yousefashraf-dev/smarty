import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminSession } from "@/lib/auth/session";
import { isSameOrigin, safeErrorMessage } from "@/lib/auth/security";
import { getSiteSettings, saveSiteSettings } from "@/lib/settings/store";
import { siteSettingsInputSchema } from "@/schemas/settings";

export async function GET() {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getSiteSettings();
  return NextResponse.json({ ok: true, settings });
}

export async function PUT(request: Request) {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const json = await request.json();
    const input = siteSettingsInputSchema.parse(json);
    const settings = await saveSiteSettings(input);
    revalidatePath("/");
    for (const locale of ["ar", "en"]) {
      revalidatePath(`/${locale}`);
      revalidatePath(`/${locale}/contact`);
    }
    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: safeErrorMessage(error, "Invalid settings") },
      { status: 400 },
    );
  }
}
