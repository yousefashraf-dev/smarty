import type { FirestoreTimestamp, LocalizedText } from "@/types/models";

export type AppLocale = "ar" | "en";

export function isAppLocale(value: string): value is AppLocale {
  return value === "ar" || value === "en";
}

function intlLocale(locale: AppLocale): string {
  return locale === "ar" ? "ar-EG" : "en-EG";
}

export function formatNumber(
  value: number,
  locale: AppLocale,
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    maximumFractionDigits: 2,
    ...options,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatPrice(
  value: number,
  locale: AppLocale,
  currencySymbol?: string,
): string {
  const symbol =
    currencySymbol ?? (locale === "ar" ? "ج.م" : "EGP");
  return `${formatNumber(value, locale)}\u00A0${symbol}`;
}

export function formatPercent(
  value: number,
  locale: AppLocale,
  fractionDigits = 0,
): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "percent",
    maximumFractionDigits: fractionDigits,
  }).format(value / 100);
}

export function formatDate(
  value: Date | FirestoreTimestamp | null | undefined,
  locale: AppLocale,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  },
): string {
  const date = timestampToDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat(intlLocale(locale), options).format(date);
}

export function formatDateTime(
  value: Date | FirestoreTimestamp | null | undefined,
  locale: AppLocale,
): string {
  return formatDate(value, locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timestampToDate(
  value: Date | FirestoreTimestamp | null | undefined,
): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  return new Date(value.seconds * 1000);
}

export function pickLocalized(
  value: LocalizedText | null | undefined,
  locale: AppLocale,
  fallback: AppLocale = "en",
): string {
  if (!value) return "";
  const primary = value[locale]?.trim();
  if (primary) return primary;
  return value[fallback]?.trim() ?? "";
}
