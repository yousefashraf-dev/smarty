import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminSession } from "@/lib/auth/session";
import { isSameOrigin, safeErrorMessage } from "@/lib/auth/security";
import { getTaxonomy, saveTaxonomy } from "@/lib/taxonomy/store";
import { taxonomySchema } from "@/schemas/taxonomy";

function revalidateCatalogue() {
  for (const locale of ["ar", "en"]) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/shop`);
    revalidatePath(`/${locale}/brands`);
  }
}

export async function GET() {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const taxonomy = await getTaxonomy();
  return NextResponse.json({ ok: true, ...taxonomy });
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
    const value = taxonomySchema.parse(json);
    const saved = await saveTaxonomy(value);
    revalidateCatalogue();
    return NextResponse.json({ ok: true, ...saved });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: safeErrorMessage(error, "Invalid taxonomy") },
      { status: 400 },
    );
  }
}
