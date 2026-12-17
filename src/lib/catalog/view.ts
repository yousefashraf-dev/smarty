import type {
  Brand,
  Category,
  LocalizedText,
  Product,
  ProductApplication,
  ProductFaq,
  ProductFeatureSection,
  ProductHighlight,
  ProductImage,
  ProductOptionGroup,
  ProductSpec,
  ProductVariant,
} from "@/types/models";

import {
  colorKey,
  getProductPriceSummary,
  primaryImageFor,
  secondaryImageFor,
  variantPricing,
  type ProductPriceSummary,
} from "./pricing";

export interface ProductCardColor {
  key: string;
  name: LocalizedText;
  hex: string;
}

export interface ProductCardQuickAdd {
  variantId: string | null;
  sku: string;
  color: ProductCardColor | null;
  unitPrice: number;
  originalUnitPrice: number;
  maxQuantity: number;
  inStock: boolean;
}

export interface ProductCardData {
  id: string;
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  brandName: LocalizedText;
  image: string;
  hoverImage: string | null;
  price: ProductPriceSummary;
  colors: ProductCardColor[];
  quickAdd: ProductCardQuickAdd | null;
  newArrival: boolean;
  featured: boolean;
  trackInventory: boolean;
  lowStockThreshold: number;
  totalStock: number;
}

export interface ProductVariantView extends Omit<ProductVariant, "images"> {
  images: ProductImage[];
  unitPrice: number;
  originalUnitPrice: number;
  discountPercent: number;
  inStock: boolean;
}

export interface ProductDetailData {
  id: string;
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  brandName: LocalizedText;
  brandSlug: string;
  categoryName: LocalizedText;
  categorySlug: string;
  images: ProductImage[];
  hasVariants: boolean;
  variants: ProductVariantView[];
  specs: ProductSpec[];
  optionGroups: ProductOptionGroup[];
  highlights: ProductHighlight[];
  applications: ProductApplication[];
  featureSections: ProductFeatureSection[];
  howItWorks: LocalizedText | null;
  installationTips: LocalizedText | null;
  faqs: ProductFaq[];
  whatsInBox: LocalizedText;
  warranty: LocalizedText;
  baseSku: string;
  currency: string;
  trackInventory: boolean;
  price: ProductPriceSummary;
}

const FALLBACK_IMAGE = "/images/seed/products/switch-1.svg";

export function toProductCardData(
  product: Product,
  brand: Brand | undefined,
): ProductCardData {
  const primary = primaryImageFor(product);
  const secondary = secondaryImageFor(product);
  const price = getProductPriceSummary(product);
  const activeVariants = product.variants
    .filter((variant) => variant.active)
    .sort((a, b) => a.order - b.order);
  const colors = activeVariants
    .filter(
      (variant, index, list) =>
        list.findIndex((item) => colorKey(item) === colorKey(variant)) ===
        index,
    )
    .map((variant) => ({
      key: colorKey(variant),
      name: variant.name,
      hex: variant.hex,
    }));

  let quickAdd: ProductCardQuickAdd | null = null;
  const hasSelectableOptions = (product.optionGroups ?? []).some((group) =>
    group.values.some((value) => value.active),
  );

  if (hasSelectableOptions) {
    quickAdd = null;
  } else if (!product.hasVariants) {
    quickAdd = {
      variantId: null,
      sku: product.baseSku,
      color: null,
      unitPrice: price.min,
      originalUnitPrice: price.originalMin,
      maxQuantity: product.trackInventory ? Math.max(0, product.stock) : 99,
      inStock: price.inStock,
    };
  } else if (activeVariants.length === 1) {
    const variant = activeVariants[0];
    if (variant) {
      const variantPrice = variantPricing(product, variant);
      quickAdd = {
        variantId: variant.id,
        sku: variant.sku,
        color: {
          key: colorKey(variant),
          name: variant.name,
          hex: variant.hex,
        },
        unitPrice: variantPrice.finalPrice,
        originalUnitPrice: variantPrice.originalPrice,
        maxQuantity: product.trackInventory
          ? Math.max(0, variant.stock)
          : 99,
        inStock: product.trackInventory ? variantPrice.inStock : true,
      };
    }
  }

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    shortDescription: product.shortDescription,
    brandName: brand?.name ?? { ar: "", en: "" },
    image: primary?.url ?? FALLBACK_IMAGE,
    hoverImage: secondary?.url ?? null,
    price,
    colors,
    quickAdd,
    newArrival: product.newArrival,
    featured: product.featured,
    trackInventory: product.trackInventory,
    lowStockThreshold: product.lowStockThreshold ?? 5,
    totalStock: price.totalStock,
  };
}

export function toProductDetailData(
  product: Product,
  brand: Brand | undefined,
  category: Category | undefined,
): ProductDetailData {
  const summary = getProductPriceSummary(product);

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    shortDescription: product.shortDescription,
    description: product.description,
    brandName: brand?.name ?? { ar: "", en: "" },
    brandSlug: brand?.slug ?? "",
    categoryName: category?.name ?? { ar: "", en: "" },
    categorySlug: category?.slug ?? "",
    images: product.images,
    hasVariants: product.hasVariants,
    variants: product.variants
      .filter((variant) => variant.active)
      .sort((a, b) => a.order - b.order)
      .map((variant) => {
        const price = variantPricing(product, variant);
        return {
          ...variant,
          unitPrice: price.finalPrice,
          originalUnitPrice: price.originalPrice,
          discountPercent: price.discountPercent,
          inStock: product.trackInventory ? price.inStock : true,
        };
      }),
    specs: [...product.specs].sort((a, b) => a.order - b.order),
    optionGroups: (product.optionGroups ?? [])
      .filter((group) => group.values.some((value) => value.active))
      .sort((a, b) => a.order - b.order)
      .map((group) => ({
        ...group,
        values: [...group.values]
          .filter((value) => value.active)
          .sort((a, b) => a.order - b.order),
      })),
    highlights: [...(product.highlights ?? [])].sort((a, b) => a.order - b.order),
    applications: [...(product.applications ?? [])].sort((a, b) => a.order - b.order),
    featureSections: [...(product.featureSections ?? [])].sort(
      (a, b) => a.order - b.order,
    ),
    howItWorks: product.howItWorks ?? null,
    installationTips: product.installationTips ?? null,
    faqs: [...(product.faqs ?? [])].sort((a, b) => a.order - b.order),
    whatsInBox: product.whatsInBox,
    warranty: product.warranty,
    baseSku: product.baseSku,
    currency: product.currency,
    trackInventory: product.trackInventory,
    price: summary,
  };
}
