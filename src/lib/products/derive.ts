import { buildSearchKeywords, normalizeArabic } from "@/lib/arabic";
import { computePrice, computeTotalStock } from "@/lib/pricing";
import type { ProductInput } from "@/schemas/product";
import type { FirestoreTimestamp, Product } from "@/types/models";

export interface ProductDerivedFields {
  finalPrice: number;
  totalStock: number;
  inStock: boolean;
  onSale: boolean;
  nameNormalized: string;
  searchKeywords: string[];
}

export function deriveProductFields(input: ProductInput): ProductDerivedFields {
  const price = computePrice(input.price, input.discount);
  const totalStock = computeTotalStock(input.stock, input.variants);
  const optionLabels = (input.optionGroups ?? []).flatMap((group) =>
    group.values.flatMap((value) => [value.label.ar, value.label.en]),
  );
  const contentText = [
    input.howItWorks?.ar,
    input.howItWorks?.en,
    input.installationTips?.ar,
    input.installationTips?.en,
    ...(input.highlights ?? []).flatMap((item) => [item.text.ar, item.text.en]),
    ...(input.applications ?? []).flatMap((item) => [item.text.ar, item.text.en]),
    ...(input.faqs ?? []).flatMap((item) => [
      item.question.ar,
      item.question.en,
      item.answer.ar,
      item.answer.en,
    ]),
  ].filter((value): value is string => Boolean(value && value.trim()));

  const searchKeywords = buildSearchKeywords([
    input.name.ar,
    input.name.en,
    input.slug,
    input.baseSku,
    input.shortDescription.ar,
    input.shortDescription.en,
    input.description.ar,
    input.description.en,
    ...input.tagIds,
    ...input.variants.flatMap((variant) => [
      variant.name.ar,
      variant.name.en,
      variant.sku,
    ]),
    ...(input.specs ?? []).flatMap((spec) => [spec.label.ar, spec.label.en, spec.value.ar, spec.value.en]),
    ...optionLabels,
    ...contentText,
  ]);

  return {
    finalPrice: price.finalPrice,
    totalStock,
    inStock: input.trackInventory ? totalStock > 0 : true,
    onSale: price.onSale,
    nameNormalized: normalizeArabic(`${input.name.ar} ${input.name.en}`),
    searchKeywords,
  };
}

export function buildProduct(
  input: ProductInput,
  id: string,
  createdAt: FirestoreTimestamp,
  updatedAt: FirestoreTimestamp,
): Product {
  return {
    ...input,
    id,
    archived: false,
    ...deriveProductFields(input),
    createdAt,
    updatedAt,
  };
}
