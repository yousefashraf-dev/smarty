import { computePrice, computeVariantPrice, type PriceResult } from "@/lib/pricing";
import { slugify } from "@/lib/arabic";
import type {
  Product,
  ProductImage,
  ProductVariant,
} from "@/types/models";

export interface VariantPricing extends PriceResult {
  variantId: string;
  inStock: boolean;
  stock: number;
}

export interface ProductPriceSummary {
  min: number;
  max: number;
  originalMin: number;
  originalMax: number;
  onSale: boolean;
  discountPercent: number;
  hasRange: boolean;
  inStock: boolean;
  totalStock: number;
}

export function variantPricing(
  product: Product,
  variant: ProductVariant,
  now: Date = new Date(),
): VariantPricing {
  const price = computeVariantPrice(
    product.price,
    variant.priceOverride,
    product.discount,
    now,
  );
  const stock = Math.max(0, Math.trunc(variant.stock));

  return {
    ...price,
    variantId: variant.id,
    inStock: variant.active && stock > 0,
    stock,
  };
}

export function getProductPriceSummary(
  product: Product,
  now: Date = new Date(),
): ProductPriceSummary {
  const activeVariants = product.variants.filter((variant) => variant.active);

  if (product.hasVariants && activeVariants.length > 0) {
    const priced = activeVariants.map((variant) =>
      variantPricing(product, variant, now),
    );

    const finals = priced.map((item) => item.finalPrice);
    const originals = priced.map((item) => item.originalPrice);
    const totalStock = priced.reduce((total, item) => total + item.stock, 0);
    const inStock = product.trackInventory
      ? priced.some((item) => item.inStock)
      : true;

    const onSalePrices = priced.filter((item) => item.onSale);

    return {
      min: Math.min(...finals),
      max: Math.max(...finals),
      originalMin: Math.min(...originals),
      originalMax: Math.max(...originals),
      onSale: onSalePrices.length > 0,
      discountPercent: onSalePrices.reduce(
        (best, item) => Math.max(best, item.discountPercent),
        0,
      ),
      hasRange: Math.min(...finals) !== Math.max(...finals),
      inStock,
      totalStock,
    };
  }

  const price = computePrice(product.price, product.discount, now);
  const stock = Math.max(0, Math.trunc(product.stock));

  return {
    min: price.finalPrice,
    max: price.finalPrice,
    originalMin: price.originalPrice,
    originalMax: price.originalPrice,
    onSale: price.onSale,
    discountPercent: price.discountPercent,
    hasRange: false,
    inStock: product.trackInventory ? stock > 0 : true,
    totalStock: stock,
  };
}

export function colorKey(variant: ProductVariant): string {
  return slugify(variant.name.en || variant.name.ar);
}

export function productColorOptions(product: Product): Array<{
  key: string;
  name: ProductVariant["name"];
  hex: string;
}> {
  const seen = new Set<string>();
  const options: Array<{
    key: string;
    name: ProductVariant["name"];
    hex: string;
  }> = [];

  for (const variant of [...product.variants].sort(
    (a, b) => a.order - b.order,
  )) {
    if (!variant.active) continue;
    const key = colorKey(variant);
    if (seen.has(key)) continue;

    seen.add(key);
    options.push({ key, name: variant.name, hex: variant.hex });
  }

  return options;
}

function sortImages(images: ProductImage[]): ProductImage[] {
  return [...images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
    return a.order - b.order;
  });
}

export function galleryImagesFor(
  product: Product,
  variantId: string | null,
): ProductImage[] {
  const base = sortImages(
    product.images.filter((image) => !image.variantId),
  );

  if (variantId) {
    const variantImages = sortImages(
      product.images.filter((image) => image.variantId === variantId),
    );
    if (variantImages.length > 0) {
      return [...variantImages, ...base];
    }
  }

  if (base.length > 0) return base;
  return sortImages(product.images);
}

export function primaryImageFor(
  product: Product,
  variantId: string | null = null,
): ProductImage | null {
  return galleryImagesFor(product, variantId)[0] ?? null;
}

export function secondaryImageFor(product: Product): ProductImage | null {
  const base = galleryImagesFor(product, null);
  return base[1] ?? null;
}
