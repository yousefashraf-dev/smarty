import "server-only";

import { normalizeArabic, normalizeDigits } from "@/lib/arabic";
import {
  listProducts,
  toProductInput,
  updateProduct,
} from "@/lib/products/store";
import type { LocalizedText, Product } from "@/types/models";

export type ImportMode = "set" | "add";

export interface ImportOptions {
  mode: ImportMode;
  updatePrices: boolean;
  updateStock: boolean;
  updateDetails: boolean;
}

export type ImportRowStatus =
  | "matched"
  | "applied"
  | "unmatched"
  | "ambiguous"
  | "invalid"
  | "skipped";

export interface ImportRowResult {
  row: number;
  rawSku: string;
  rawName: string;
  productId: string | null;
  productName: LocalizedText | null;
  variantId: string | null;
  oldPrice: number | null;
  newPrice: number | null;
  oldStock: number | null;
  newStock: number | null;
  status: ImportRowStatus;
  message?: string;
}

export interface ImportSummary {
  total: number;
  matched: number;
  unmatched: number;
  ambiguous: number;
  invalid: number;
  applied: number;
  skipped: number;
}

export interface ImportResult {
  fileName: string;
  dryRun: boolean;
  rows: ImportRowResult[];
  summary: ImportSummary;
}

type SheetRow = Record<string, unknown>;

interface Match {
  product: Product;
  variantId: string | null;
}

const SKU_ALIASES = [
  "sku",
  "code",
  "item code",
  "itemcode",
  "product code",
  "barcode",
  "كود",
  "الكود",
  "كود المنتج",
  "رمز",
  "الرمز",
  "باركود",
  "الباركود",
];

const NAME_ALIASES = [
  "name",
  "product",
  "product name",
  "title",
  "item",
  "اسم",
  "الاسم",
  "اسم المنتج",
  "المنتج",
  "الصنف",
  "اسم الصنف",
];

const PRICE_ALIASES = [
  "price",
  "selling price",
  "sale price",
  "unit price",
  "سعر",
  "السعر",
  "سعر البيع",
  "الثمن",
  "السعر بالجنيه",
];

const STOCK_ALIASES = [
  "stock",
  "quantity",
  "qty",
  "available",
  "available quantity",
  "count",
  "on hand",
  "الكمية",
  "الكميه",
  "العدد",
  "الاعداد",
  "المخزون",
  "المتاح",
  "المتاح للبيع",
];

const SHORT_DESCRIPTION_ALIASES = [
  "short description",
  "short desc",
  "summary",
  "وصف مختصر",
  "وصف قصير",
  "نبذة",
];

const DESCRIPTION_ALIASES = [
  "description",
  "details",
  "long description",
  "الوصف",
  "التفاصيل",
  "الوصف الكامل",
];

const LOW_STOCK_ALIASES = [
  "low stock",
  "low stock threshold",
  "low_stock",
  "threshold",
  "حد التنبيه",
  "الحد الأدنى",
  "حد المخزون",
];

const BRAND_ALIASES = ["brand", "العلامة", "الماركة", "البراند"];
const CATEGORY_ALIASES = ["category", "القسم", "الفئة", "التصنيف"];

function normalizeKey(value: string): string {
  return normalizeArabic(value).replace(/\s+/g, " ").trim();
}

function cellValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function pick(row: SheetRow, aliases: string[]): string {
  const normalized = new Map<string, unknown>();
  for (const [key, value] of Object.entries(row)) {
    normalized.set(normalizeKey(key), value);
  }
  for (const alias of aliases) {
    const value = normalized.get(normalizeKey(alias));
    const text = cellValue(value);
    if (text) return text;
  }
  return "";
}

function toNumber(value: string): number | null {
  if (!value) return null;
  const cleaned = normalizeDigits(value)
    .replace(/[^\d.,-]/g, "")
    .replace(/,/g, "");
  if (!cleaned || cleaned === "-" || cleaned === ".") return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function localizedFromText(value: string): Partial<LocalizedText> {
  if (!value) return {};
  const hasArabic = /[\u0600-\u06FF]/.test(value);
  return hasArabic ? { ar: value } : { en: value };
}

async function parseSheet(
  buffer: Buffer,
  fileName: string,
): Promise<SheetRow[]> {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) {
    const XLSX = await import("xlsx");
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = sheetName ? workbook.Sheets[sheetName] : undefined;
    if (!sheet) return [];
    return XLSX.utils.sheet_to_json<SheetRow>(sheet, {
      defval: "",
      raw: false,
    });
  }

  const Papa = (await import("papaparse")).default;
  const text = buffer.toString("utf8").replace(/^\uFEFF/, "");
  const parsed = Papa.parse<SheetRow>(text, {
    header: true,
    skipEmptyLines: true,
  });
  return parsed.data;
}

function buildIndex(products: Product[]) {
  const bySku = new Map<string, Match[]>();
  const byName = new Map<string, Match[]>();

  function add(
    map: Map<string, Match[]>,
    key: string,
    match: Match,
  ): void {
    const normalized = key.trim();
    if (!normalized) return;
    const list = map.get(normalized) ?? [];
    if (!list.some((item) => item.product.id === match.product.id && item.variantId === match.variantId)) {
      list.push(match);
    }
    map.set(normalized, list);
  }

  for (const product of products) {
    add(bySku, normalizeKey(product.baseSku), { product, variantId: null });
    for (const variant of product.variants) {
      add(bySku, normalizeKey(variant.sku), { product, variantId: variant.id });
    }
    add(byName, normalizeArabic(`${product.name.ar} ${product.name.en}`), {
      product,
      variantId: null,
    });
  }

  return { bySku, byName };
}

function resolveRow(
  row: SheetRow,
  index: ReturnType<typeof buildIndex>,
): Match[] {
  const sku = pick(row, SKU_ALIASES);
  if (sku) {
    const match = index.bySku.get(normalizeKey(sku));
    if (match && match.length > 0) return match;
  }
  const name = pick(row, NAME_ALIASES);
  if (name) {
    const match = index.byName.get(normalizeArabic(name));
    if (match && match.length > 0) return match;
  }
  return [];
}

function emptySummary(): ImportSummary {
  return {
    total: 0,
    matched: 0,
    unmatched: 0,
    ambiguous: 0,
    invalid: 0,
    applied: 0,
    skipped: 0,
  };
}

async function runImport(
  buffer: Buffer,
  fileName: string,
  options: ImportOptions,
  dryRun: boolean,
): Promise<ImportResult> {
  const products = await listProducts();
  const working = new Map<string, Product>(
    products.map((product) => [
      product.id,
      JSON.parse(JSON.stringify(product)) as Product,
    ]),
  );
  const index = buildIndex(products);
  const sheet = await parseSheet(buffer, fileName);
  const rows: ImportRowResult[] = [];
  const summary = emptySummary();
  const changed = new Set<string>();

  sheet.forEach((sheetRow, position) => {
    const rowNumber = position + 2;
    const rawSku = pick(sheetRow, SKU_ALIASES);
    const rawName = pick(sheetRow, NAME_ALIASES);
    const price = toNumber(pick(sheetRow, PRICE_ALIASES));
    const stock = toNumber(pick(sheetRow, STOCK_ALIASES));
    const lowStock = toNumber(pick(sheetRow, LOW_STOCK_ALIASES));
    const shortDescription = pick(sheetRow, SHORT_DESCRIPTION_ALIASES);
    const description = pick(sheetRow, DESCRIPTION_ALIASES);
    const brandText = pick(sheetRow, BRAND_ALIASES);
    const categoryText = pick(sheetRow, CATEGORY_ALIASES);

    summary.total += 1;

    if (!rawSku && !rawName) {
      summary.invalid += 1;
      rows.push({
        row: rowNumber,
        rawSku,
        rawName,
        productId: null,
        productName: null,
        variantId: null,
        oldPrice: null,
        newPrice: null,
        oldStock: null,
        newStock: null,
        status: "invalid",
        message: "No SKU or name in this row",
      });
      return;
    }

    const matches = resolveRow(sheetRow, index);
    if (matches.length === 0) {
      summary.unmatched += 1;
      rows.push({
        row: rowNumber,
        rawSku,
        rawName,
        productId: null,
        productName: null,
        variantId: null,
        oldPrice: null,
        newPrice: null,
        oldStock: null,
        newStock: null,
        status: "unmatched",
        message: "No product matched",
      });
      return;
    }
    if (matches.length > 1) {
      summary.ambiguous += 1;
      rows.push({
        row: rowNumber,
        rawSku,
        rawName,
        productId: null,
        productName: null,
        variantId: null,
        oldPrice: null,
        newPrice: null,
        oldStock: null,
        newStock: null,
        status: "ambiguous",
        message: "More than one product matched",
      });
      return;
    }

    const match = matches[0]!;
    const product = working.get(match.product.id);
    if (!product) {
      summary.skipped += 1;
      rows.push({
        row: rowNumber,
        rawSku,
        rawName,
        productId: null,
        productName: null,
        variantId: null,
        oldPrice: null,
        newPrice: null,
        oldStock: null,
        newStock: null,
        status: "skipped",
        message: "Product no longer exists",
      });
      return;
    }

    summary.matched += 1;

    const variant = match.variantId
      ? product.variants.find((item) => item.id === match.variantId) ?? null
      : product.hasVariants && product.variants.length === 1
        ? product.variants[0] ?? null
        : null;

    const oldPrice = variant
      ? variant.priceOverride ?? product.price
      : product.price;
    const oldStock = variant ? variant.stock : product.stock;

    let newPrice = oldPrice;
    if (options.updatePrices && price !== null) {
      newPrice = Math.max(0, price);
    }

    let newStock = oldStock;
    if (options.updateStock && stock !== null) {
      const base = options.mode === "add" ? oldStock : 0;
      newStock = Math.max(0, Math.round(base + stock));
    }

    const hasChange =
      (options.updatePrices && price !== null && newPrice !== oldPrice) ||
      (options.updateStock && stock !== null && newStock !== oldStock) ||
      (options.updateDetails &&
        Boolean(shortDescription || description || brandText || categoryText)) ||
      lowStock !== null;

    if (!hasChange) {
      summary.skipped += 1;
      rows.push({
        row: rowNumber,
        rawSku,
        rawName,
        productId: product.id,
        productName: product.name,
        variantId: variant?.id ?? null,
        oldPrice,
        newPrice: oldPrice,
        oldStock,
        newStock: oldStock,
        status: "skipped",
        message: "Nothing to update",
      });
      return;
    }

    if (!dryRun) {
      if (options.updatePrices && price !== null) {
        if (variant) variant.priceOverride = newPrice;
        else product.price = newPrice;
      }
      if (options.updateStock && stock !== null) {
        if (variant) variant.stock = newStock;
        else product.stock = newStock;
      }
      if (options.updateStock && lowStock !== null && !variant) {
        product.lowStockThreshold = Math.max(0, Math.round(lowStock));
      }
      if (options.updateDetails) {
        if (shortDescription) {
          product.shortDescription = {
            ...product.shortDescription,
            ...localizedFromText(shortDescription),
          };
        }
        if (description) {
          product.description = {
            ...product.description,
            ...localizedFromText(description),
          };
        }
      }
      changed.add(product.id);
    }

    rows.push({
      row: rowNumber,
      rawSku,
      rawName,
      productId: product.id,
      productName: product.name,
      variantId: variant?.id ?? null,
      oldPrice,
      newPrice,
      oldStock,
      newStock,
      status: dryRun ? "matched" : "applied",
    });
  });

  if (!dryRun) {
    for (const id of changed) {
      const product = working.get(id);
      if (!product) continue;
      await updateProduct(id, toProductInput(product));
    }
    summary.applied = rows.filter((row) => row.status === "applied").length;
  }

  summary.unmatched = rows.filter((row) => row.status === "unmatched").length;
  summary.ambiguous = rows.filter((row) => row.status === "ambiguous").length;
  summary.invalid = rows.filter((row) => row.status === "invalid").length;
  summary.skipped = rows.filter((row) => row.status === "skipped").length;
  summary.matched = rows.filter(
    (row) =>
      row.status === "matched" ||
      row.status === "applied" ||
      row.status === "skipped",
  ).length;

  return { fileName, dryRun, rows, summary };
}

export async function previewImport(
  buffer: Buffer,
  fileName: string,
  options: ImportOptions,
): Promise<ImportResult> {
  return runImport(buffer, fileName, options, true);
}

export async function applyImport(
  buffer: Buffer,
  fileName: string,
  options: ImportOptions,
): Promise<ImportResult> {
  return runImport(buffer, fileName, options, false);
}
