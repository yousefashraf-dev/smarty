import { z } from "zod";
import {
  discountSchema,
  firestoreTimestampSchema,
  hexColorSchema,
  idSchema,
  imageUrlSchema,
  localizedTextSchema,
  seoSchema,
  shortLocalizedTextSchema,
  slugSchema,
} from "./common";

export const productImageSchema = z.object({
  id: idSchema,
  url: imageUrlSchema,
  publicId: z.string().nullable().optional(),
  alt: localizedTextSchema,
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  order: z.number().int().min(0),
  isPrimary: z.boolean(),
  variantId: idSchema.nullable().optional(),
});

export const productVariantSchema = z.object({
  id: idSchema,
  name: localizedTextSchema,
  hex: hexColorSchema,
  sku: z.string().trim().min(1).max(80),
  stock: z.number().int().min(0).max(1_000_000),
  priceOverride: z.number().min(0).max(10_000_000).nullable(),
  images: z.array(productImageSchema),
  active: z.boolean(),
  order: z.number().int().min(0),
});

export const productSpecSchema = z.object({
  id: idSchema,
  label: localizedTextSchema,
  value: localizedTextSchema,
  order: z.number().int().min(0),
  group: localizedTextSchema.nullable().optional(),
});

const optionalLocalizedTextSchema = z.object({
  ar: z.string().trim().max(5000).default(""),
  en: z.string().trim().max(5000).default(""),
});

export const productOptionValueSchema = z.object({
  id: idSchema,
  label: localizedTextSchema,
  priceDelta: z.number().min(-1_000_000).max(1_000_000),
  skuSuffix: z.string().trim().max(40),
  active: z.boolean(),
  order: z.number().int().min(0),
  metadata: z
    .object({
      deviceType: z.enum(["switch", "sensor"]).nullable().optional(),
      protocol: z.enum(["wifi", "zigbee"]).nullable().optional(),
      mounting: z.enum(["flat", "concealed"]).nullable().optional(),
      gangs: z.number().int().min(1).max(12).nullable().optional(),
    })
    .nullable()
    .optional(),
});

export const productOptionGroupSchema = z.object({
  id: idSchema,
  key: z.string().trim().min(1).max(60),
  label: localizedTextSchema,
  required: z.boolean(),
  order: z.number().int().min(0),
  values: z.array(productOptionValueSchema).max(30),
});

export const productHighlightSchema = z.object({
  id: idSchema,
  text: localizedTextSchema,
  order: z.number().int().min(0),
});

export const productApplicationSchema = z.object({
  id: idSchema,
  text: localizedTextSchema,
  order: z.number().int().min(0),
});

export const productFeatureSectionSchema = z.object({
  id: idSchema,
  title: localizedTextSchema,
  body: localizedTextSchema,
  image: z
    .object({
      url: imageUrlSchema,
      publicId: z.string().nullable().optional(),
      alt: localizedTextSchema,
      width: z.number().int().positive().nullable().optional(),
      height: z.number().int().positive().nullable().optional(),
    })
    .nullable()
    .optional(),
  order: z.number().int().min(0),
});

export const productFaqSchema = z.object({
  id: idSchema,
  question: localizedTextSchema,
  answer: localizedTextSchema,
  order: z.number().int().min(0),
});

const productBaseSchema = z.object({
  slug: slugSchema,
  name: localizedTextSchema,
  shortDescription: shortLocalizedTextSchema,
  description: localizedTextSchema,
  categoryId: idSchema,
  brandId: idSchema.or(z.literal("")),
  tagIds: z.array(idSchema).max(30),

  images: z.array(productImageSchema).min(1, "At least one image is required"),
  hasVariants: z.boolean(),
  variants: z.array(productVariantSchema).max(50),
  specs: z.array(productSpecSchema).max(60),
  optionGroups: z.array(productOptionGroupSchema).max(12).optional().default([]),
  highlights: z.array(productHighlightSchema).max(30).optional().default([]),
  applications: z.array(productApplicationSchema).max(30).optional().default([]),
  featureSections: z
    .array(productFeatureSectionSchema)
    .max(20)
    .optional()
    .default([]),
  howItWorks: optionalLocalizedTextSchema.nullable().optional(),
  installationTips: optionalLocalizedTextSchema.nullable().optional(),
  faqs: z.array(productFaqSchema).max(30).optional().default([]),

  whatsInBox: localizedTextSchema,
  warranty: localizedTextSchema,
  baseSku: z.string().trim().max(80).default(""),

  price: z.number().min(0).max(10_000_000),
  discount: discountSchema,
  currency: z.string().trim().length(3),

  stock: z.number().int().min(0).max(1_000_000),
  lowStockThreshold: z.number().int().min(0).max(10_000),
  trackInventory: z.boolean(),

  active: z.boolean(),
  featured: z.boolean(),
  newArrival: z.boolean(),

  seo: seoSchema,
});

export const productInputSchema = productBaseSchema.superRefine((value, ctx) => {
  if (value.hasVariants && value.variants.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["variants"],
      message: "Add at least one colour/variant or turn colours off",
    });
  }

  if (!value.hasVariants && value.variants.length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["variants"],
      message: "Remove variants before turning colours off",
    });
  }

  if (value.discount.type === "percentage" && value.discount.value > 100) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["discount", "value"],
      message: "Percentage discount cannot exceed 100%",
    });
  }

  const seenSkus = new Set<string>();
  const allSkus = [
    value.baseSku,
    ...value.variants.map((variant) => variant.sku),
  ];
  for (const sku of allSkus) {
    const key = sku.trim().toLowerCase();
    if (seenSkus.has(key)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["variants"],
        message: `Duplicate SKU: ${sku}`,
      });
    }
    seenSkus.add(key);
  }

  if (value.discount.type === "fixed" && value.discount.value > value.price) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["discount", "value"],
      message: "Fixed discount cannot exceed the product price",
    });
  }
});

export const productSchema = productBaseSchema.extend({
  id: idSchema,
  archived: z.boolean(),
  finalPrice: z.number().min(0),
  totalStock: z.number().int().min(0),
  inStock: z.boolean(),
  onSale: z.boolean(),
  nameNormalized: z.string(),
  searchKeywords: z.array(z.string()),
  createdAt: firestoreTimestampSchema,
  updatedAt: firestoreTimestampSchema,
});

export type ProductImageInput = z.infer<typeof productImageSchema>;
export type ProductVariantInput = z.infer<typeof productVariantSchema>;
export type ProductSpecInput = z.infer<typeof productSpecSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
export type ProductDoc = z.infer<typeof productSchema>;
