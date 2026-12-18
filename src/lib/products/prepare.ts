import "server-only";

import { randomBytes } from "node:crypto";

export function generateProductSku(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = randomBytes(2).toString("hex").toUpperCase();
  return `SM-${stamp}-${rand}`;
}

function localizedPair(
  value: unknown,
  fallbackAr: string,
  fallbackEn: string,
): { ar: string; en: string } {
  const record =
    value && typeof value === "object"
      ? (value as { ar?: unknown; en?: unknown })
      : {};
  const ar = typeof record.ar === "string" ? record.ar.trim() : "";
  const en = typeof record.en === "string" ? record.en.trim() : "";
  if (!ar && !en) return { ar: fallbackAr, en: fallbackEn };
  return { ar: ar || en, en: en || ar };
}

/**
 * Makes the admin product payload forgiving before Zod validation:
 * optional brand, auto-generated SKU codes and auto-filled descriptions.
 */
export function prepareProductPayload(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object") return {};
  const json = { ...(raw as Record<string, unknown>) };

  if (typeof json.brandId !== "string") json.brandId = "";

  const name = localizedPair(json.name, "", "");
  json.name = name;

  const shortDescription = localizedPair(
    json.shortDescription,
    name.ar,
    name.en,
  );
  json.shortDescription = shortDescription;

  const description = localizedPair(
    json.description,
    shortDescription.ar,
    shortDescription.en,
  );
  json.description = description;

  json.whatsInBox = localizedPair(
    json.whatsInBox,
    "المنتج + دليل الاستخدام",
    "Product + user guide",
  );
  json.warranty = localizedPair(
    json.warranty,
    "ضمان سنة ضد عيوب الصناعة",
    "1-year warranty",
  );

  const seo =
    json.seo && typeof json.seo === "object"
      ? { ...(json.seo as Record<string, unknown>) }
      : {};
  seo.title = localizedPair(seo.title, name.ar, name.en);
  seo.description = localizedPair(
    seo.description,
    shortDescription.ar,
    shortDescription.en,
  );
  if (!("ogImage" in seo)) seo.ogImage = null;
  json.seo = seo;

  const rawSku = typeof json.baseSku === "string" ? json.baseSku.trim() : "";
  const baseSku = rawSku || generateProductSku();
  json.baseSku = baseSku;

  if (Array.isArray(json.images)) {
    json.images = json.images.map((image) => {
      if (!image || typeof image !== "object") return image;
      const item = { ...(image as Record<string, unknown>) };
      item.alt = localizedPair(item.alt, name.ar, name.en);
      return item;
    });
  }

  if (Array.isArray(json.variants)) {
    json.variants = json.variants.map((variant, index) => {
      if (!variant || typeof variant !== "object") return variant;
      const item = { ...(variant as Record<string, unknown>) };
      const sku = typeof item.sku === "string" ? item.sku.trim() : "";
      item.sku = sku || `${baseSku}-V${index + 1}`;
      item.name = localizedPair(
        item.name,
        `${name.ar} - ${index + 1}`,
        `${name.en} - ${index + 1}`,
      );
      return item;
    });
  }

  return json;
}
