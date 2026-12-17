import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/auth/session";
import { isSameOrigin, safeErrorMessage } from "@/lib/auth/security";
import { createUploadSignature, type StorageFolder } from "@/lib/storage";

const bodySchema = z.object({
  folder: z.enum(["products", "brands", "banners", "partners", "categories"]),
});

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
    const { folder } = bodySchema.parse(json);
    const signature = createUploadSignature(folder as StorageFolder);
    return NextResponse.json({ ok: true, ...signature });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: safeErrorMessage(error, "Upload signature failed"),
      },
      { status: 500 },
    );
  }
}
