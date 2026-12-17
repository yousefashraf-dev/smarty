import { z } from "zod";
import { GOVERNORATE_CODES, ORDER_STATUS_VALUES } from "@/lib/constants";
import {
  isValidEgyptianPhone,
  normalizeEgyptianPhone,
} from "@/lib/arabic";
import {
  firestoreTimestampSchema,
  idSchema,
  imageUrlSchema,
  localizedTextSchema,
} from "./common";

export const orderStatusSchema = z.enum(ORDER_STATUS_VALUES);

export const customerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "اكتب اسمك بشكل صحيح.")
    .max(120, "الاسم طويل جدًا.")
    .refine(
      (value) => /^[\p{Script=Arabic}\p{Script=Latin}\s'’-]+$/u.test(value),
      "الاسم لازم يكون حروف بس.",
    ),
  phone: z
    .string()
    .trim()
    .min(1, "رقم الموبايل مطلوب.")
    .refine(
      isValidEgyptianPhone,
      "اكتب رقم موبايل مصري صحيح (010/011/012/015).",
    )
    .transform(normalizeEgyptianPhone),
  governorate: z.enum(GOVERNORATE_CODES, {
    message: "اختار المحافظة.",
  }),
  city: z
    .string()
    .trim()
    .min(2, "اكتب المدينة أو المنطقة.")
    .max(120, "اسم المدينة طويل جدًا."),
  address: z
    .string()
    .trim()
    .min(3, "اكتب العنوان بالتفصيل.")
    .max(400, "العنوان طويل جدًا."),
  landmark: z.string().trim().max(200).default(""),
  notes: z.string().trim().max(1000).default(""),
});

export const orderItemInputOptionSchema = z.object({
  groupKey: z.string().trim().min(1).max(60),
  valueId: idSchema,
});

export const cartItemInputSchema = z.object({
  productId: idSchema,
  variantId: idSchema.nullable().default(null),
  quantity: z
    .number()
    .int("الكمية غير صالحة.")
    .min(1, "الكمية غير صالحة.")
    .max(99, "الكمية المسموحة 99 كحد أقصى."),
  options: z.array(orderItemInputOptionSchema).max(20).default([]),
});

export const createOrderInputSchema = z.object({
  customer: customerSchema,
  items: z
    .array(cartItemInputSchema)
    .min(1, "السلة فاضية.")
    .max(50, "عدد المنتجات كبير جدًا."),
  withInstallation: z.boolean().default(true),
  locale: z.enum(["ar", "en"]),
  honeypot: z.string().max(0, "طلب غير صالح.").default(""),
});

export const orderStatusUpdateSchema = z.object({
  status: orderStatusSchema,
});

export const orderStatusEntrySchema = z.object({
  status: orderStatusSchema,
  at: firestoreTimestampSchema,
  byUid: z.string().nullable(),
  byEmail: z.string().nullable(),
  note: z.string().nullable(),
});

export const orderItemOptionSchema = z.object({
  groupKey: z.string(),
  groupLabel: localizedTextSchema,
  valueId: z.string(),
  valueLabel: localizedTextSchema,
});

export const orderItemSchema = z.object({
  productId: idSchema,
  variantId: idSchema.nullable(),
  slug: z.string(),
  name: localizedTextSchema,
  brandName: localizedTextSchema,
  color: z
    .object({ name: localizedTextSchema, hex: z.string() })
    .nullable(),
  options: z.array(orderItemOptionSchema).default([]),
  sku: z.string(),
  image: imageUrlSchema,
  unitPrice: z.number().min(0),
  originalUnitPrice: z.number().min(0),
  quantity: z.number().int().min(1),
  lineTotal: z.number().min(0),
});

export const orderSchema = z.object({
  id: idSchema,
  orderNumber: z.string().regex(/^SM-\d{4}-\d{6,}$/),
  status: orderStatusSchema,
  customer: customerSchema.extend({
    phoneNormalized: z.string().regex(/^01[0125]\d{8}$/),
  }),
  items: z.array(orderItemSchema).min(1),
  subtotal: z.number().min(0),
  discountTotal: z.number().min(0),
  withInstallation: z.boolean(),
  installationFee: z.number().min(0),
  deliveryFee: z.number().min(0),
  deliveryFeeNote: localizedTextSchema.nullable(),
  grandTotal: z.number().min(0),
  currency: z.string().length(3),
  locale: z.enum(["ar", "en"]),
  notes: z.string(),
  internalNotes: z.string(),
  whatsappMessage: z.string(),
  statusHistory: z.array(orderStatusEntrySchema),
  stockAdjustedAt: firestoreTimestampSchema.nullable(),
  createdAt: firestoreTimestampSchema,
  updatedAt: firestoreTimestampSchema,
});

export type CustomerInput = z.infer<typeof customerSchema>;
export type CreateOrderInput = z.infer<typeof createOrderInputSchema>;
export type OrderStatusValue = z.infer<typeof orderStatusSchema>;
export type OrderItemInput = z.infer<typeof orderItemSchema>;
export type OrderDoc = z.infer<typeof orderSchema>;
