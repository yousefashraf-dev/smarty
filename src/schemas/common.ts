import { z } from "zod";

export const firestoreTimestampSchema = z.object({
  seconds: z.number().int().nonnegative(),
  nanoseconds: z.number().int().min(0).max(999_999_999),
});

export const localizedTextSchema = z.object({
  ar: z.string().trim().min(1, "Arabic text is required").max(5000),
  en: z.string().trim().min(1, "English text is required").max(5000),
});

export const shortLocalizedTextSchema = z.object({
  ar: z.string().trim().min(1).max(300),
  en: z.string().trim().min(1).max(300),
});

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug is too short")
  .max(140)
  .regex(
    /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u,
    "Use letters, numbers and single dashes only",
  );

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex colour, e.g. #14B8A6");

export const idSchema = z.string().trim().min(1).max(128);

export const hrefSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (value) => value.startsWith("/") || /^https?:\/\//i.test(value),
    "Use a relative path or an http(s) URL",
  );

export const imageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (value) =>
      value.startsWith("/") ||
      /^https?:\/\//i.test(value) ||
      value.startsWith("data:image/"),
    "Use a valid image URL",
  );

export const imageAssetSchema = z.object({
  url: imageUrlSchema,
  publicId: z.string().nullable().optional(),
  alt: localizedTextSchema,
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
});

export const seoSchema = z.object({
  title: localizedTextSchema,
  description: localizedTextSchema,
  ogImage: imageUrlSchema.nullable().optional(),
});

export const discountTypeSchema = z.enum(["none", "percentage", "fixed"]);

export const discountSchema = z.object({
  type: discountTypeSchema,
  value: z.number().min(0).max(1_000_000),
  startsAt: firestoreTimestampSchema.nullable().optional(),
  endsAt: firestoreTimestampSchema.nullable().optional(),
});

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128);

export type LocalizedTextInput = z.infer<typeof localizedTextSchema>;
export type ImageAssetInput = z.infer<typeof imageAssetSchema>;
export type SeoInput = z.infer<typeof seoSchema>;
export type DiscountInput = z.infer<typeof discountSchema>;
