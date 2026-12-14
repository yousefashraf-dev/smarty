import { z } from "zod";
import {
  firestoreTimestampSchema,
  hrefSchema,
  idSchema,
  imageAssetSchema,
  imageUrlSchema,
  localizedTextSchema,
} from "./common";

export const partnerLogoInputSchema = z.object({
  name: localizedTextSchema,
  logoUrl: imageUrlSchema,
  publicId: z.string().nullable().optional(),
  link: hrefSchema.or(z.literal("")),
  order: z.number().int().min(0).max(10_000),
  active: z.boolean(),
});

export const partnerLogoSchema = partnerLogoInputSchema.extend({
  id: idSchema,
  createdAt: firestoreTimestampSchema,
  updatedAt: firestoreTimestampSchema,
});

const optionalLocalizedTextSchema = z.object({
  ar: z.string().trim().max(5000).default(""),
  en: z.string().trim().max(5000).default(""),
});

export const bannerInputSchema = z.object({
  type: z.enum(["hero", "promo"]),
  eyebrow: optionalLocalizedTextSchema.default({ ar: "", en: "" }),
  title: optionalLocalizedTextSchema.default({ ar: "", en: "" }),
  subtitle: optionalLocalizedTextSchema.default({ ar: "", en: "" }),
  image: imageAssetSchema.nullable(),
  ctaLabel: optionalLocalizedTextSchema.default({ ar: "", en: "" }),
  ctaHref: hrefSchema.or(z.literal("")).default(""),
  order: z.number().int().min(0).max(10_000).default(0),
  active: z.boolean().default(true),
  startsAt: firestoreTimestampSchema.nullable().optional(),
  endsAt: firestoreTimestampSchema.nullable().optional(),
});

export const bannerSchema = bannerInputSchema.extend({
  id: idSchema,
  createdAt: firestoreTimestampSchema,
  updatedAt: firestoreTimestampSchema,
});

export type PartnerLogoInput = z.infer<typeof partnerLogoInputSchema>;
export type PartnerLogoDoc = z.infer<typeof partnerLogoSchema>;
export type BannerInput = z.infer<typeof bannerInputSchema>;
export type BannerDoc = z.infer<typeof bannerSchema>;
