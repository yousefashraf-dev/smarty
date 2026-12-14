import { normalizeArabic } from "@/lib/arabic";
import { PRODUCTS_PER_PAGE } from "@/lib/constants";
import { pickLocalized, type AppLocale } from "@/lib/format";
import type {
  Brand,
  Category,
  LocalizedText,
  Product,
  Tag,
} from "@/types/models";

import {
  colorKey,
  getProductPriceSummary,
  productColorOptions,
} from "./pricing";

export const SHOP_SORT_KEYS = [
  "featured",
  "newest",
  "price-asc",
  "price-desc",
  "name",
] as const;

export type ShopSortKey = (typeof SHOP_SORT_KEYS)[number];

export interface ShopFilters {
  q: string;
  categories: string[];
  brands: string[];
  tags: string[];
  colors: string[];
  min: number | null;
  max: number | null;
  onSale: boolean;
  inStock: boolean;
  sort: ShopSortKey;
  page: number;
}

export const EMPTY_SHOP_FILTERS: ShopFilters = {
  q: "",
  categories: [],
  brands: [],
  tags: [],
  colors: [],
  min: null,
  max: null,
  onSale: false,
  inStock: false,
  sort: "featured",
  page: 1,
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function listValue(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value : [value ?? ""];
  const items = raw
    .flatMap((item) => item.split(","))
    .map((item) => item.trim())
    .filter(Boolean);
  return [...new Set(items)];
}

function parseNumber(value: string): number | null {
  if (!value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function isSortKey(value: string): value is ShopSortKey {
  return (SHOP_SORT_KEYS as readonly string[]).includes(value);
}

export function parseShopFilters(params: RawSearchParams): ShopFilters {
  const sort = firstValue(params.sort);

  return {
    q: firstValue(params.q).trim(),
    categories: listValue(params.category),
    brands: listValue(params.brand),
    tags: listValue(params.tag),
    colors: listValue(params.color),
    min: parseNumber(firstValue(params.min)),
    max: parseNumber(firstValue(params.max)),
    onSale: ["1", "true"].includes(firstValue(params.sale)),
    inStock: ["1", "true"].includes(firstValue(params.stock)),
    sort: isSortKey(sort) ? sort : "featured",
    page: Math.max(1, Math.trunc(parseNumber(firstValue(params.page)) ?? 1)),
  };
}

export function shopHref(
  filters: ShopFilters,
  overrides: Partial<ShopFilters> = {},
): string {
  const next = { ...filters, ...overrides };
  const params = new URLSearchParams();

  if (next.q.trim()) params.set("q", next.q.trim());
  if (next.categories.length) params.set("category", next.categories.join(","));
  if (next.brands.length) params.set("brand", next.brands.join(","));
  if (next.tags.length) params.set("tag", next.tags.join(","));
  if (next.colors.length) params.set("color", next.colors.join(","));
  if (next.min !== null) params.set("min", String(next.min));
  if (next.max !== null) params.set("max", String(next.max));
  if (next.onSale) params.set("sale", "1");
  if (next.inStock) params.set("stock", "1");
  if (next.sort !== "featured") params.set("sort", next.sort);
  if (next.page > 1) params.set("page", String(next.page));

  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
}

export function activeFilterCount(filters: ShopFilters): number {
  return (
    filters.categories.length +
    filters.brands.length +
    filters.tags.length +
    filters.colors.length +
    (filters.q ? 1 : 0) +
    (filters.min !== null || filters.max !== null ? 1 : 0) +
    (filters.onSale ? 1 : 0) +
    (filters.inStock ? 1 : 0)
  );
}

export interface ShopFacets {
  priceMin: number;
  priceMax: number;
  categories: Array<{
    slug: string;
    name: LocalizedText;
    count: number;
    image: Category["image"];
  }>;
  brands: Array<{ slug: string; name: LocalizedText; count: number }>;
  tags: Array<{
    slug: string;
    name: LocalizedText;
    type: Tag["type"];
    count: number;
  }>;
  colors: Array<{
    key: string;
    name: LocalizedText;
    hex: string;
    count: number;
  }>;
}

export function buildShopFacets(
  products: Product[],
  categories: Category[],
  brands: Brand[],
  tags: Tag[],
): ShopFacets {
  const categoryCount = new Map<string, number>();
  const brandCount = new Map<string, number>();
  const tagCount = new Map<string, number>();
  const colors = new Map<
    string,
    { name: LocalizedText; hex: string; count: number }
  >();

  let priceMin = Number.POSITIVE_INFINITY;
  let priceMax = 0;

  for (const product of products) {
    categoryCount.set(
      product.categoryId,
      (categoryCount.get(product.categoryId) ?? 0) + 1,
    );
    brandCount.set(
      product.brandId,
      (brandCount.get(product.brandId) ?? 0) + 1,
    );
    for (const tagId of product.tagIds) {
      tagCount.set(tagId, (tagCount.get(tagId) ?? 0) + 1);
    }

    const summary = getProductPriceSummary(product);
    priceMin = Math.min(priceMin, summary.min);
    priceMax = Math.max(priceMax, summary.max);

    const seenColors = new Set<string>();
    for (const option of productColorOptions(product)) {
      if (seenColors.has(option.key)) continue;
      seenColors.add(option.key);

      const existing = colors.get(option.key);
      if (existing) {
        existing.count += 1;
      } else {
        colors.set(option.key, {
          name: option.name,
          hex: option.hex,
          count: 1,
        });
      }
    }
  }

  return {
    priceMin: Number.isFinite(priceMin) ? Math.floor(priceMin) : 0,
    priceMax: priceMax > 0 ? Math.ceil(priceMax) : 0,
    categories: categories
      .filter((category) => category.active)
      .sort((a, b) => a.order - b.order)
      .map((category) => ({
        slug: category.slug,
        name: category.name,
        count: categoryCount.get(category.id) ?? 0,
        image: category.image,
      }))
      .filter((category) => category.count > 0),
    brands: brands
      .filter((brand) => brand.active)
      .sort((a, b) => a.order - b.order)
      .map((brand) => ({
        slug: brand.slug,
        name: brand.name,
        count: brandCount.get(brand.id) ?? 0,
      }))
      .filter((brand) => brand.count > 0),
    tags: tags
      .filter((tag) => tag.active)
      .sort((a, b) => a.order - b.order)
      .map((tag) => ({
        slug: tag.slug,
        name: tag.name,
        type: tag.type,
        count: tagCount.get(tag.id) ?? 0,
      }))
      .filter((tag) => tag.count > 0),
    colors: [...colors.entries()]
      .map(([key, value]) => ({ key, ...value }))
      .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key)),
  };
}

function searchText(product: Product): string {
  const colorNames = product.variants.flatMap((variant) => [
    variant.name.ar,
    variant.name.en,
    colorKey(variant),
  ]);
  return normalizeArabic(
    [product.nameNormalized, ...product.searchKeywords, ...colorNames].join(" "),
  );
}

function matchesQuery(product: Product, query: string): boolean {
  const tokens = normalizeArabic(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = searchText(product);
  return tokens.every((token) => haystack.includes(token));
}

export interface ShopSelection {
  items: Product[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
}

export function selectShopProducts(
  products: Product[],
  filters: ShopFilters,
  categories: Category[],
  brands: Brand[],
  tags: Tag[],
  locale: AppLocale,
): ShopSelection {
  const categoryIds = filters.categories
    .map((slug) => categories.find((item) => item.slug === slug)?.id)
    .filter((id): id is string => Boolean(id));
  const brandIds = filters.brands
    .map((slug) => brands.find((item) => item.slug === slug)?.id)
    .filter((id): id is string => Boolean(id));
  const tagIds = filters.tags
    .map((slug) => tags.find((item) => item.slug === slug)?.id)
    .filter((id): id is string => Boolean(id));

  const selectedColors = new Set(filters.colors);

  const filtered = products.filter((product) => {
    if (filters.q && !matchesQuery(product, filters.q)) return false;

    if (categoryIds.length && !categoryIds.includes(product.categoryId)) {
      return false;
    }
    if (brandIds.length && !brandIds.includes(product.brandId)) return false;
    if (tagIds.length && !product.tagIds.some((id) => tagIds.includes(id))) {
      return false;
    }

    if (selectedColors.size) {
      const productColors = productColorOptions(product).map(
        (option) => option.key,
      );
      if (!productColors.some((key) => selectedColors.has(key))) return false;
    }

    const summary = getProductPriceSummary(product);

    if (filters.min !== null && summary.max < filters.min) return false;
    if (filters.max !== null && summary.min > filters.max) return false;
    if (filters.onSale && !summary.onSale) return false;
    if (filters.inStock && !summary.inStock) return false;

    return true;
  });

  filtered.sort((a, b) => {
    switch (filters.sort) {
      case "newest":
        return b.createdAt.seconds - a.createdAt.seconds;
      case "price-asc": {
        const diff =
          getProductPriceSummary(a).min - getProductPriceSummary(b).min;
        return diff || compareNames(a, b, locale);
      }
      case "price-desc": {
        const diff =
          getProductPriceSummary(b).max - getProductPriceSummary(a).max;
        return diff || compareNames(a, b, locale);
      }
      case "name":
        return compareNames(a, b, locale);
      case "featured":
      default: {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.newArrival !== b.newArrival) return a.newArrival ? -1 : 1;
        return b.createdAt.seconds - a.createdAt.seconds;
      }
    }
  });

  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / PRODUCTS_PER_PAGE));
  const page = Math.min(filters.page, pages);
  const start = (page - 1) * PRODUCTS_PER_PAGE;

  return {
    items: filtered.slice(start, start + PRODUCTS_PER_PAGE),
    total,
    page,
    pages,
    pageSize: PRODUCTS_PER_PAGE,
  };
}

function compareNames(a: Product, b: Product, locale: AppLocale): number {
  return pickLocalized(a.name, locale).localeCompare(
    pickLocalized(b.name, locale),
    locale === "ar" ? "ar" : "en",
  );
}

export function selectRelatedProducts(
  products: Product[],
  product: Product,
  limit = 4,
): Product[] {
  return products
    .filter(
      (candidate) =>
        candidate.id !== product.id &&
        (candidate.categoryId === product.categoryId ||
          candidate.brandId === product.brandId),
    )
    .sort((a, b) => {
      const sameCategoryA = a.categoryId === product.categoryId ? 1 : 0;
      const sameCategoryB = b.categoryId === product.categoryId ? 1 : 0;
      if (sameCategoryA !== sameCategoryB) {
        return sameCategoryB - sameCategoryA;
      }
      return b.createdAt.seconds - a.createdAt.seconds;
    })
    .slice(0, limit);
}
