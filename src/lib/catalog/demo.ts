import { buildSearchKeywords, normalizeArabic } from "@/lib/arabic";
import { computePrice, computeTotalStock } from "@/lib/pricing";
import type {
  Banner,
  Brand,
  Category,
  FirestoreTimestamp,
  PartnerLogo,
  Product,
  Tag,
} from "@/types/models";
import {
  banners as bannerSeeds,
  brands as brandSeeds,
  categories as categorySeeds,
  partnerLogos as partnerSeeds,
  products as productSeeds,
  tags as tagSeeds,
  type ProductSeed,
} from "@/data/seed-data";

import type { CatalogData } from "./data";

function timestamp(offsetSeconds = 0): FirestoreTimestamp {
  const seconds = Math.floor(Date.now() / 1000) - offsetSeconds;
  return { seconds, nanoseconds: 0 };
}

function seo(title: string, en: string, description: string, enDescription: string) {
  return {
    title: { ar: title, en },
    description: { ar: description, en: enDescription },
    ogImage: null,
  };
}

function demoCategories(): Category[] {
  return categorySeeds.map((seed, index) => ({
    id: seed.id,
    slug: seed.slug,
    name: seed.name,
    description: seed.description,
    image: {
      url: seed.imageUrl,
      publicId: null,
      alt: seed.name,
      width: 1200,
      height: 900,
    },
    icon: seed.icon,
    parentId: seed.parentId,
    order: seed.order,
    active: seed.active,
    seo: seo(seed.name.ar, seed.name.en, seed.description.ar, seed.description.en),
    createdAt: timestamp(index),
    updatedAt: timestamp(index),
  }));
}

function demoBrands(): Brand[] {
  return brandSeeds.map((seed, index) => ({
    id: seed.id,
    slug: seed.slug,
    name: seed.name,
    description: seed.description,
    logo: {
      url: seed.logoUrl,
      publicId: null,
      alt: seed.name,
      width: 400,
      height: 200,
    },
    website: seed.website,
    order: seed.order,
    active: seed.active,
    seo: seo(seed.name.ar, seed.name.en, seed.description.ar, seed.description.en),
    createdAt: timestamp(index),
    updatedAt: timestamp(index),
  }));
}

function demoTags(): Tag[] {
  return tagSeeds.map((seed, index) => ({
    id: seed.id,
    slug: seed.slug,
    name: seed.name,
    type: seed.type,
    order: seed.order,
    active: seed.active,
    createdAt: timestamp(index),
    updatedAt: timestamp(index),
  }));
}

function demoPartners(): PartnerLogo[] {
  return partnerSeeds.map((seed, index) => ({
    id: seed.id,
    name: seed.name,
    logoUrl: seed.logoUrl,
    publicId: null,
    link: seed.link,
    order: seed.order,
    active: seed.active,
    createdAt: timestamp(index),
    updatedAt: timestamp(index),
  }));
}

export function demoBanners(): Banner[] {
  return bannerSeeds.map((seed, index) => ({
    id: seed.id,
    type: seed.type,
    eyebrow: seed.eyebrow,
    title: seed.title,
    subtitle: seed.subtitle,
    image: {
      url: seed.imageUrl,
      publicId: null,
      alt: seed.title,
      width: 1600,
      height: 700,
    },
    ctaLabel: seed.ctaLabel,
    ctaHref: seed.ctaHref,
    order: seed.order,
    active: seed.active,
    startsAt: null,
    endsAt: null,
    createdAt: timestamp(index),
    updatedAt: timestamp(index),
  }));
}

function buildDemoProduct(
  seed: ProductSeed,
  index: number,
  categoryName: string,
  categoryNameEn: string,
  brandName: string,
  brandNameEn: string,
  tagNames: string[],
): Product {
  const now = timestamp(index * 60 * 60);
  const price = computePrice(seed.price, seed.discount);
  const totalStock = computeTotalStock(seed.stock, seed.variants);
  const colorNames = seed.variants.flatMap((variant) => [
    variant.name.ar,
    variant.name.en,
  ]);
  const searchKeywords = buildSearchKeywords([
    seed.name.ar,
    seed.name.en,
    seed.slug,
    seed.baseSku,
    categoryName,
    categoryNameEn,
    brandName,
    brandNameEn,
    ...tagNames,
    ...seed.variants.flatMap((variant) => [
      variant.name.ar,
      variant.name.en,
      variant.sku,
    ]),
    ...colorNames,
  ]);

  return {
    id: seed.id,
    slug: seed.slug,
    name: seed.name,
    shortDescription: seed.shortDescription,
    description: seed.description,
    categoryId: seed.categoryId,
    brandId: seed.brandId,
    tagIds: seed.tagIds,
    images: seed.images,
    hasVariants: seed.hasVariants,
    variants: seed.variants,
    specs: seed.specs,
    optionGroups: seed.optionGroups ?? [],
    highlights: seed.highlights ?? [],
    applications: seed.applications ?? [],
    featureSections: seed.featureSections ?? [],
    howItWorks: seed.howItWorks ?? null,
    installationTips: seed.installationTips ?? null,
    faqs: seed.faqs ?? [],
    whatsInBox: seed.whatsInBox,
    warranty: seed.warranty,
    baseSku: seed.baseSku,
    price: seed.price,
    discount: seed.discount,
    currency: seed.currency,
    stock: seed.stock,
    lowStockThreshold: seed.lowStockThreshold,
    trackInventory: seed.trackInventory,
    active: seed.active,
    featured: seed.featured,
    newArrival: seed.newArrival,
    archived: false,
    seo: seo(
      seed.name.ar,
      seed.name.en,
      seed.shortDescription.ar,
      seed.shortDescription.en,
    ),
    finalPrice: price.finalPrice,
    totalStock,
    inStock: seed.trackInventory ? totalStock > 0 : true,
    onSale: price.onSale,
    nameNormalized: normalizeArabic(`${seed.name.ar} ${seed.name.en}`),
    searchKeywords,
    createdAt: now,
    updatedAt: now,
  };
}

export function buildDemoCatalog(): CatalogData {
  const categories = demoCategories();
  const brands = demoBrands();
  const tags = demoTags();
  const partners = demoPartners();
  const banners = demoBanners();

  const categoryById = new Map(categories.map((item) => [item.id, item]));
  const brandById = new Map(brands.map((item) => [item.id, item]));
  const tagById = new Map(tags.map((item) => [item.id, item]));

  const products = productSeeds.map((seed, index) => {
    const category = categoryById.get(seed.categoryId);
    const brand = brandById.get(seed.brandId);
    const tagNames = seed.tagIds.flatMap((id) => {
      const tag = tagById.get(id);
      return tag ? [tag.name.ar, tag.name.en] : [];
    });

    return buildDemoProduct(
      seed,
      index,
      category?.name.ar ?? "",
      category?.name.en ?? "",
      brand?.name.ar ?? "",
      brand?.name.en ?? "",
      tagNames,
    );
  });

  return {
    configured: true,
    demo: true,
    products,
    categories,
    brands,
    tags,
    partners,
    banners,
  };
}
