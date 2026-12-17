import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminSession } from "@/lib/auth/session";
import { isSameOrigin, safeErrorMessage } from "@/lib/auth/security";
import {
  applyImport,
  previewImport,
  type ImportMode,
  type ImportOptions,
} from "@/lib/products/import";

export const runtime = "nodejs";
export const maxDuration = 60;

function revalidateCatalogue() {
  for (const locale of ["ar", "en"]) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/shop`);
    revalidatePath(`/${locale}/brands`);
  }
  revalidatePath("/");
}

function bool(value: FormDataEntryValue | null, fallback: boolean): boolean {
  if (value === null) return fallback;
  return value === "true" || value === "1" || value === "on";
}

export async function POST(request: Request) {
  const session = await verifyAdminSession();
  if (!session?.admin) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden" },
      { status: 403 },
    );
  }

  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No file uploaded" },
        { status: 400 },
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { ok: false, error: "The uploaded file is empty" },
        { status: 400 },
      );
    }

    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, error: "File is larger than 15 MB" },
        { status: 400 },
      );
    }

    const modeValue = String(form.get("mode") ?? "set");
    const mode: ImportMode = modeValue === "add" ? "add" : "set";

    const options: ImportOptions = {
      mode,
      updatePrices: bool(form.get("updatePrices"), true),
      updateStock: bool(form.get("updateStock"), true),
      updateDetails: bool(form.get("updateDetails"), false),
    };

    const dryRun = bool(form.get("dryRun"), true);
    const buffer = Buffer.from(await file.arrayBuffer());

    const result = dryRun
      ? await previewImport(buffer, file.name, options)
      : await applyImport(buffer, file.name, options);

    if (!dryRun) revalidateCatalogue();

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: safeErrorMessage(error, "Could not read the file"),
      },
      { status: 400 },
    );
  }
}
