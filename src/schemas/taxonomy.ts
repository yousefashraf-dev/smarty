import { z } from "zod";
import {
  firestoreTimestampSchema,
  hrefSchema,
  idSchema,
  imageAssetSchema,
  localizedTextSchema,
  seoSchema,
  slugSchema,
} from "./common";

export const categoryInputSchema = z.object({
  slug: slugSchema,
  name: localizedTextSchema,
  description: localizedTextSchema,
  image: imageAssetSchema.nullable(),
  icon: z.string().trim().max(80).nullable(),
  parentId: idSchema.nullable(),
  order: z.number().int().min(0).max(10_000),
  active: z.boolean(),
  seo: seoSchema,
});

export const categorySchema = categoryInputSchema.extend({
  id: idSchema,
  createdAt: firestoreTimestampSchema,
  updatedAt: firestoreTimestampSchema,
});

export const brandInputSchema = z.object({
  slug: slugSchema,
  name: localizedTextSchema,
  description: localizedTextSchema,
  logo: imageAssetSchema.nullable(),
  website: hrefSchema.or(z.literal("")),
  order: z.number().int().min(0).max(10_000),
  active: z.boolean(),
  seo: seoSchema,
});

export const brandSchema = brandInputSchema.extend({
  id: idSchema,
  createdAt: firestoreTimestampSchema,
  updatedAt: firestoreTimestampSchema,
});

export const tagInputSchema = z.object({
  slug: slugSchema,
  name: localizedTextSchema,
  type: z.enum(["protocol", "general"]),
  order: z.number().int().min(0).max(10_000),
  active: z.boolean(),
});

export const tagSchema = tagInputSchema.extend({
  id: idSchema,
  createdAt: firestoreTimestampSchema,
  updatedAt: firestoreTimestampSchema,
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;
export type CategoryDoc = z.infer<typeof categorySchema>;
export type BrandInput = z.infer<typeof brandInputSchema>;
export type BrandDoc = z.infer<typeof brandSchema>;
export type TagInput = z.infer<typeof tagInputSchema>;
export type TagDoc = z.infer<typeof tagSchema>;

export const taxonomySchema = z.object({
  categories: z.array(categorySchema).max(200),
  brands: z.array(brandSchema).max(200),
  tags: z.array(tagSchema).max(300),
});

export type TaxonomyInput = z.infer<typeof taxonomySchema>;
