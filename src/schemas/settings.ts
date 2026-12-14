import { z } from "zod";
import {
  firestoreTimestampSchema,
  imageAssetSchema,
  localizedTextSchema,
  seoSchema,
} from "./common";

export const socialLinksSchema = z.object({
  facebook: z.string().trim().url().or(z.literal("")),
  instagram: z.string().trim().url().or(z.literal("")),
  tiktok: z.string().trim().url().or(z.literal("")),
  youtube: z.string().trim().url().or(z.literal("")),
});

export const deliverySettingsSchema = z.object({
  mode: z.enum(["flat", "byGovernorate", "freeThreshold", "whatsapp"]),
  flatFee: z.number().min(0).max(100_000),
  freeThreshold: z.number().min(0).max(10_000_000).nullable(),
  note: localizedTextSchema,
});

export const siteSettingsInputSchema = z.object({
  storeName: localizedTextSchema,
  tagline: localizedTextSchema,
  description: localizedTextSchema,
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\d{8,15}$/, "Use international digits only, e.g. 201012345678"),
  phone: z.string().trim().min(5).max(30),
  email: z.string().trim().email(),
  address: localizedTextSchema,
  hours: localizedTextSchema,
  social: socialLinksSchema,
  currencyCode: z.string().trim().length(3),
  currencySymbol: localizedTextSchema,
  delivery: deliverySettingsSchema,
  logo: imageAssetSchema.nullable(),
  footerText: localizedTextSchema,
  seo: seoSchema,
});

export const siteSettingsSchema = siteSettingsInputSchema.extend({
  updatedAt: firestoreTimestampSchema.optional(),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsInputSchema>;
export type SiteSettingsDoc = z.infer<typeof siteSettingsSchema>;
