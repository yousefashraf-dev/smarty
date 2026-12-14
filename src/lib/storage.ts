import "server-only";

import { v2 as cloudinary } from "cloudinary";
import type { UploadApiResponse } from "cloudinary";
import { serverEnv } from "@/lib/env";

export type StorageFolder =
  | "products"
  | "brands"
  | "banners"
  | "partners"
  | "categories";

export interface StoredImage {
  url: string;
  publicId: string;
  width: number | null;
  height: number | null;
  format: string | null;
  bytes: number | null;
}

export interface UploadImageOptions {
  folder: StorageFolder;
  filename?: string;
}

export interface StorageProvider {
  upload(file: Buffer, options: UploadImageOptions): Promise<StoredImage>;
  remove(publicId: string): Promise<void>;
}

export interface SignedUpload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

const ROOT_FOLDER = "smarty";

/** Whether Cloudinary credentials are present (does not validate them). */
export function isStorageConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

function configureCloudinary(): void {
  cloudinary.config({
    cloud_name: serverEnv.cloudinaryCloudName,
    api_key: serverEnv.cloudinaryApiKey,
    api_secret: serverEnv.cloudinaryApiSecret,
    secure: true,
  });
}

function folderPath(folder: StorageFolder): string {
  return `${ROOT_FOLDER}/${folder}`;
}

function toStoredImage(result: UploadApiResponse): StoredImage {
  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: typeof result.width === "number" ? result.width : null,
    height: typeof result.height === "number" ? result.height : null,
    format: result.format ?? null,
    bytes: typeof result.bytes === "number" ? result.bytes : null,
  };
}

export async function uploadImage(
  file: Buffer,
  { folder, filename }: UploadImageOptions,
): Promise<StoredImage> {
  configureCloudinary();

  return new Promise<StoredImage>((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      {
        folder: folderPath(folder),
        resource_type: "image",
        use_filename: Boolean(filename),
        unique_filename: true,
        overwrite: false,
        ...(filename ? { filename_override: filename } : {}),
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload returned no result"));
          return;
        }
        resolve(toStoredImage(result));
      },
    );

    upload.end(file);
  });
}

export async function removeImage(publicId: string): Promise<void> {
  configureCloudinary();
  await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });
}

export const storage: StorageProvider = {
  upload: uploadImage,
  remove: removeImage,
};

/**
 * Signature payload for direct browser uploads (admin-only route handler).
 * The browser compresses the image first, then posts it to Cloudinary with
 * these fields — the API secret never leaves the server.
 */
export function createUploadSignature(folder: StorageFolder): SignedUpload {
  configureCloudinary();
  const timestamp = Math.floor(Date.now() / 1000);
  const folderName = folderPath(folder);
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder: folderName },
    serverEnv.cloudinaryApiSecret,
  );

  return {
    cloudName: serverEnv.cloudinaryCloudName,
    apiKey: serverEnv.cloudinaryApiKey,
    timestamp,
    folder: folderName,
    signature,
  };
}
