"use client";

import imageCompression from "browser-image-compression";

export type UploadFolder =
  | "products"
  | "brands"
  | "banners"
  | "partners"
  | "categories";

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number | null;
  height: number | null;
}

export async function uploadToCloudinary(
  file: File,
  folder: UploadFolder,
): Promise<UploadedImage> {
  let toUpload = file;
  try {
    toUpload = await imageCompression(file, {
      maxSizeMB: 2,
      maxWidthOrHeight: 2000,
      initialQuality: 0.86,
      useWebWorker: false,
    });
  } catch {
    toUpload = file;
  }

  const sigRes = await fetch("/api/admin/upload-signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  });
  const sig = await sigRes.json();
  if (!sig.ok) throw new Error(sig.error || "Signature failed");

  const fd = new FormData();
  fd.append("file", toUpload, file.name || "image.webp");
  fd.append("api_key", sig.apiKey);
  fd.append("timestamp", String(sig.timestamp));
  fd.append("signature", sig.signature);
  fd.append("folder", sig.folder);
  fd.append("allowed_formats", sig.allowedFormats);

  const up = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
    { method: "POST", body: fd },
  );
  const data = await up.json();
  if (!up.ok) throw new Error(data.error?.message || "Upload failed");

  return {
    url: data.secure_url as string,
    publicId: data.public_id as string,
    width: typeof data.width === "number" ? data.width : null,
    height: typeof data.height === "number" ? data.height : null,
  };
}
