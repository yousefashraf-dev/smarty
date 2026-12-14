import type { Discount, FirestoreTimestamp } from "@/types/models";

export interface PriceResult {
  originalPrice: number;
  finalPrice: number;
  discountAmount: number;
  discountPercent: number;
  onSale: boolean;
}

export function roundMoney(value: number): number {
  return Math.max(0, Math.round((value + Number.EPSILON) * 100) / 100);
}

function discountBoundaryToDate(
  value: FirestoreTimestamp | null | undefined,
): Date | null {
  if (!value) return null;
  return new Date(value.seconds * 1000);
}

/** Whether a discount is enabled at the given moment. */
export function isDiscountActive(
  discount: Discount | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!discount || discount.type === "none" || discount.value <= 0) {
    return false;
  }

  const startsAt = discountBoundaryToDate(discount.startsAt);
  const endsAt = discountBoundaryToDate(discount.endsAt);

  if (startsAt && now < startsAt) return false;
  if (endsAt && now > endsAt) return false;

  return discount.type === "percentage"
    ? discount.value > 0 && discount.value <= 100
    : discount.value > 0;
}

/**
 * Single source of truth for pricing. Used by the admin preview, catalog
 * cache, cart revalidation and the WhatsApp invoice so they never disagree.
 */
export function computePrice(
  price: number,
  discount: Discount | null | undefined,
  now: Date = new Date(),
): PriceResult {
  const originalPrice = roundMoney(price);

  if (!isDiscountActive(discount, now) || !discount) {
    return {
      originalPrice,
      finalPrice: originalPrice,
      discountAmount: 0,
      discountPercent: 0,
      onSale: false,
    };
  }

  const rawAmount =
    discount.type === "percentage"
      ? originalPrice * (Math.min(discount.value, 100) / 100)
      : discount.value;

  const discountAmount = roundMoney(Math.min(rawAmount, originalPrice));
  const finalPrice = roundMoney(originalPrice - discountAmount);
  const discountPercent =
    originalPrice > 0
      ? Math.round((discountAmount / originalPrice) * 100)
      : 0;

  return {
    originalPrice,
    finalPrice,
    discountAmount,
    discountPercent,
    onSale: finalPrice < originalPrice,
  };
}

/** Effective price for a product/variant, honouring an optional override. */
export function computeVariantPrice(
  basePrice: number,
  priceOverride: number | null | undefined,
  discount: Discount | null | undefined,
  now: Date = new Date(),
): PriceResult {
  const price =
    typeof priceOverride === "number" && priceOverride >= 0
      ? priceOverride
      : basePrice;
  return computePrice(price, discount, now);
}

export function computeTotalStock(
  stock: number,
  variants: Array<{ stock: number; active: boolean }>,
): number {
  if (variants.length === 0) return Math.max(0, Math.trunc(stock));
  return variants
    .filter((variant) => variant.active)
    .reduce((total, variant) => total + Math.max(0, Math.trunc(variant.stock)), 0);
}
