import { X } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickLocalized, formatPrice, type AppLocale } from "@/lib/format";
import {
  activeFilterCount,
  shopHref,
  type ShopFacets,
  type ShopFilters,
} from "@/lib/catalog/filters";

interface ActiveFiltersProps {
  filters: ShopFilters;
  facets: ShopFacets;
  locale: AppLocale;
}

export async function ActiveFilters({
  filters,
  facets,
  locale,
}: ActiveFiltersProps) {
  const t = await getTranslations("shop");
  const count = activeFilterCount(filters);
  if (count === 0) return null;

  const chips: Array<{ key: string; label: string; href: string; hex?: string }> =
    [];

  if (filters.q) {
    chips.push({
      key: `q:${filters.q}`,
      label: `“${filters.q}”`,
      href: shopHref(filters, { q: "" }),
    });
  }

  for (const slug of filters.categories) {
    const item = facets.categories.find((entry) => entry.slug === slug);
    chips.push({
      key: `category:${slug}`,
      label: item ? pickLocalized(item.name, locale) : slug,
      href: shopHref(filters, {
        categories: filters.categories.filter((value) => value !== slug),
      }),
    });
  }

  for (const slug of filters.brands) {
    const item = facets.brands.find((entry) => entry.slug === slug);
    chips.push({
      key: `brand:${slug}`,
      label: item ? pickLocalized(item.name, locale) : slug,
      href: shopHref(filters, {
        brands: filters.brands.filter((value) => value !== slug),
      }),
    });
  }

  for (const slug of filters.tags) {
    const item = facets.tags.find((entry) => entry.slug === slug);
    chips.push({
      key: `tag:${slug}`,
      label: item ? pickLocalized(item.name, locale) : slug,
      href: shopHref(filters, {
        tags: filters.tags.filter((value) => value !== slug),
      }),
    });
  }

  for (const key of filters.colors) {
    const item = facets.colors.find((entry) => entry.key === key);
    chips.push({
      key: `color:${key}`,
      label: item ? pickLocalized(item.name, locale) : key,
      hex: item?.hex,
      href: shopHref(filters, {
        colors: filters.colors.filter((value) => value !== key),
      }),
    });
  }

  if (filters.min !== null || filters.max !== null) {
    const min = filters.min !== null ? formatPrice(filters.min, locale) : "…";
    const max = filters.max !== null ? formatPrice(filters.max, locale) : "…";
    chips.push({
      key: "price",
      label: `${min} – ${max}`,
      href: shopHref(filters, { min: null, max: null }),
    });
  }

  if (filters.inStock) {
    chips.push({
      key: "stock",
      label: t("inStock"),
      href: shopHref(filters, { inStock: false }),
    });
  }

  if (filters.onSale) {
    chips.push({
      key: "sale",
      label: t("onSale"),
      href: shopHref(filters, { onSale: false }),
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">
        {t("activeFilters")}
      </span>
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          scroll={false}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-medium text-brand-deep transition-colors hover:border-brand-400 hover:bg-surface/40"
        >
          {chip.hex && (
            <span
              className="size-3 rounded-full border border-black/10"
              style={{ backgroundColor: chip.hex }}
            />
          )}
          {chip.label}
          <X className="size-3 text-muted-foreground" />
        </Link>
      ))}
      {count > 1 && (
        <Link
          href={shopHref(filters, {
            q: "",
            categories: [],
            brands: [],
            tags: [],
            colors: [],
            min: null,
            max: null,
            onSale: false,
            inStock: false,
          })}
          scroll={false}
          className="text-xs font-semibold text-brand-700 underline-offset-4 hover:underline"
        >
          {t("clearAll")}
        </Link>
      )}
    </div>
  );
}
