import { z } from "zod";
import { GOVERNORATE_CODES, ORDER_STATUS_VALUES } from "@/lib/constants";
import {
  isValidEgyptianPhone,
  isValidFullName,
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
    .min(3, "Please enter your full name")
    .max(120)
    .refine(
      isValidFullName,
      "Enter at least three name parts using Arabic or English letters only",
    ),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .refine(
      isValidEgyptianPhone,
      "Enter a valid Egyptian mobile number (010/011/012/015)",
    )
    .transform(normalizeEgyptianPhone),
  governorate: z.enum(GOVERNORATE_CODES),
  city: z.string().trim().min(2, "City or area is required").max(120),
  address: z
    .string()
    .trim()
    .min(5, "Street and building details are required")
    .max(400),
  landmark: z.string().trim().max(200),
  notes: z.string().trim().max(1000),
});

export const cartItemInputSchema = z.object({
  productId: idSchema,
  variantId: idSchema.nullable(),
  quantity: z.number().int().min(1).max(99),
});

export const createOrderInputSchema = z.object({
  customer: customerSchema,
  items: z.array(cartItemInputSchema).min(1).max(100),
  locale: z.enum(["ar", "en"]),
  consent: z
    .boolean()
    .refine((value) => value === true, "Please accept the WhatsApp consent"),
  notes: z.string().trim().max(1000).default(""),
  honeypot: z.string().max(0).default(""),
});

export const orderStatusEntrySchema = z.object({
  status: orderStatusSchema,
  at: firestoreTimestampSchema,
  byUid: z.string().nullable(),
  byEmail: z.string().nullable(),
  note: z.string().nullable(),
});

export const orderItemSchema = z.object({
  productId: idSchema,
  variantId: idSchema.nullable(),
  name: localizedTextSchema,
  brandName: localizedTextSchema,
  color: z
    .object({ name: localizedTextSchema, hex: z.string() })
    .nullable(),
  sku: z.string(),
  image: imageUrlSchema,
  unitPrice: z.number().min(0),
  originalUnitPrice: z.number().min(0),
  quantity: z.number().int().min(1),
  lineTotal: z.number().min(0),
});

export const orderSchema = z.object({
  id: idSchema,
  orderNumber: z.string().regex(/^SM-\d{4}-\d{6}$/),
  status: orderStatusSchema,
  customer: customerSchema.extend({
    phoneNormalized: z.string().regex(/^01[0125]\d{8}$/),
  }),
  items: z.array(orderItemSchema).min(1),
  subtotal: z.number().min(0),
  discountTotal: z.number().min(0),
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
