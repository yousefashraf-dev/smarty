"use client";

import { useTransition } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import {
  shopHref,
  SHOP_SORT_KEYS,
  type ShopFilters,
  type ShopSortKey,
} from "@/lib/catalog/filters";
import { cn } from "@/lib/utils";

const LABEL_KEYS: Record<ShopSortKey, string> = {
  featured: "sortFeatured",
  newest: "sortNewest",
  "price-asc": "sortPriceAsc",
  "price-desc": "sortPriceDesc",
  name: "sortName",
};

export function SortSelect({ filters }: { filters: ShopFilters }) {
  const t = useTranslations("shop");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label
      className={cn(
        "relative inline-flex items-center gap-2 text-sm",
        pending && "opacity-60",
      )}
    >
      <span className="hidden text-muted-foreground sm:inline">
        {t("sort")}
      </span>
      <span className="relative">
        <select
          value={filters.sort}
          onChange={(event) => {
            const sort = event.target.value as ShopSortKey;
            startTransition(() => {
              router.push(shopHref(filters, { page: 1, sort }), {
                scroll: false,
              });
            });
          }}
          className="h-10 appearance-none rounded-full border border-border bg-white/80 pe-9 ps-4 text-sm font-medium text-brand-deep shadow-sm transition-colors hover:border-brand-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          {SHOP_SORT_KEYS.map((key) => (
            <option key={key} value={key}>
              {t(LABEL_KEYS[key])}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      </span>
    </label>
  );
}
