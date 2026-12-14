"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowUpRight, Check, SlidersHorizontal } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { formatPrice, pickLocalized, type AppLocale } from "@/lib/format";
import {
  activeFilterCount,
  shopHref,
  type ShopFacets,
  type ShopFilters as ShopFiltersState,
} from "@/lib/catalog/filters";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface ShopFiltersProps {
  facets: ShopFacets;
  filters: ShopFiltersState;
}

type FilterGroup = "categories" | "brands" | "tags" | "colors";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </h3>
      {children}
    </section>
  );
}

function CheckRow({
  label,
  count,
  checked,
  onClick,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-start text-sm transition-colors hover:bg-brand-50/70",
        checked ? "text-brand-deep" : "text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "grid size-4 shrink-0 place-items-center rounded border transition-colors",
          checked
            ? "border-brand-600 bg-brand-600 text-white"
            : "border-border bg-white",
        )}
      >
        {checked && <Check className="size-3" />}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {typeof count === "number" && (
        <span className="text-[11px] tabular-nums text-muted-foreground/80">
          {count}
        </span>
      )}
    </button>
  );
}

export function ShopFilters({ facets, filters }: ShopFiltersProps) {
  const t = useTranslations("shop");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [minInput, setMinInput] = useState(filters.min?.toString() ?? "");
  const [maxInput, setMaxInput] = useState(filters.max?.toString() ?? "");

  useEffect(() => {
    setMinInput(filters.min?.toString() ?? "");
    setMaxInput(filters.max?.toString() ?? "");
  }, [filters.min, filters.max]);

  const activeCount = activeFilterCount(filters);

  function push(overrides: Partial<ShopFiltersState>) {
    startTransition(() => {
      router.push(shopHref(filters, { page: 1, ...overrides }), {
        scroll: false,
      });
    });
  }

  function toggle(group: FilterGroup, value: string) {
    const current = filters[group];
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    push({ [group]: next });
  }

  function applyPrice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const min = minInput.trim() === "" ? null : Number(minInput);
    const max = maxInput.trim() === "" ? null : Number(maxInput);
    push({
      min: min !== null && Number.isFinite(min) && min >= 0 ? min : null,
      max: max !== null && Number.isFinite(max) && max >= 0 ? max : null,
    });
  }

  const panel = (
    <div className={cn("space-y-6", pending && "opacity-60")}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-brand-deep">
          <SlidersHorizontal className="size-4 text-brand-600" />
          {t("filters")}
        </h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={() =>
              push({
                q: "",
                categories: [],
                brands: [],
                tags: [],
                colors: [],
                min: null,
                max: null,
                onSale: false,
                inStock: false,
              })
            }
            className="text-xs font-medium text-brand-700 underline-offset-4 hover:underline"
          >
            {t("clearAll")}
          </button>
        )}
      </div>

      <Section title={t("priceRange")}>
        <form onSubmit={applyPrice} className="grid grid-cols-2 gap-2">
          <label>
            <span className="mb-1 block text-[10px] text-muted-foreground">
              {t("minPrice")}
            </span>
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              value={minInput}
              onChange={(event) => setMinInput(event.target.value)}
              placeholder={String(Math.round(facets.priceMin))}
              className="h-10 rounded-xl bg-white"
            />
          </label>
          <label>
            <span className="mb-1 block text-[10px] text-muted-foreground">
              {t("maxPrice")}
            </span>
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              value={maxInput}
              onChange={(event) => setMaxInput(event.target.value)}
              placeholder={String(Math.round(facets.priceMax))}
              className="h-10 rounded-xl bg-white"
            />
          </label>
          <Button
            type="submit"
            size="sm"
            variant="outline"
            className="col-span-2 h-9"
          >
            {t("applyPrice")}
          </Button>
        </form>
        <p className="text-[11px] text-muted-foreground">
          {t("minPrice")} <bdi>{formatPrice(facets.priceMin, locale)}</bdi>
          {" — "}
          {t("maxPrice")} <bdi>{formatPrice(facets.priceMax, locale)}</bdi>
        </p>
      </Section>

      <Section title={t("availability")}>
        <CheckRow
          label={t("inStock")}
          checked={filters.inStock}
          onClick={() => push({ inStock: !filters.inStock })}
        />
        <CheckRow
          label={t("onSale")}
          checked={filters.onSale}
          onClick={() => push({ onSale: !filters.onSale })}
        />
      </Section>

      {facets.categories.length > 0 && (
        <Section title={t("category")}>
          {facets.categories.map((category) => (
            <CheckRow
              key={category.slug}
              label={pickLocalized(category.name, locale)}
              count={category.count}
              checked={filters.categories.includes(category.slug)}
              onClick={() => toggle("categories", category.slug)}
            />
          ))}
        </Section>
      )}

      {facets.colors.length > 0 && (
        <Section title={t("color")}>
          <div className="grid grid-cols-2 gap-1.5">
            {facets.colors.map((color) => {
              const checked = filters.colors.includes(color.key);
              return (
                <button
                  key={color.key}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggle("colors", color.key)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-2 py-1.5 text-start text-xs transition-colors",
                    checked
                      ? "border-brand-400 bg-surface/40 text-brand-deep"
                      : "border-border/70 bg-white/60 text-muted-foreground hover:border-brand-200",
                  )}
                >
                  <span
                    className="size-4 shrink-0 rounded-full border border-black/25 shadow-sm"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="flex-1 truncate">
                    {pickLocalized(color.name, locale)}
                  </span>
                  <span className="text-[10px] tabular-nums text-muted-foreground/70">
                    {color.count}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {facets.brands.length > 0 && (
        <Section title={t("brand")}>
          {facets.brands.map((brand) => (
            <CheckRow
              key={brand.slug}
              label={pickLocalized(brand.name, locale)}
              count={brand.count}
              checked={filters.brands.includes(brand.slug)}
              onClick={() => toggle("brands", brand.slug)}
            />
          ))}
        </Section>
      )}

      {(() => {
        const featureTags = facets.tags.filter((tag) => tag.type !== "protocol");
        const renderTags = (items: typeof facets.tags) => (
          <div className="flex flex-wrap gap-1.5">
            {items.map((tag) => {
              const checked = filters.tags.includes(tag.slug);
              return (
                <button
                  key={tag.slug}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggle("tags", tag.slug)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                    checked
                      ? "border-brand-400 bg-brand-50 text-brand-deep"
                      : "border-border/70 bg-white/60 text-muted-foreground hover:border-brand-200",
                  )}
                >
                  {pickLocalized(tag.name, locale)}
                  <span className="ms-1 text-[10px] opacity-70">{tag.count}</span>
                </button>
              );
            })}
          </div>
        );
        return (
          <>
            {featureTags.length > 0 && (
              <Section title={t("featuresGroup")}>
                {renderTags(featureTags)}
              </Section>
            )}
          </>
        );
      })()}

      <Section title={t("installation")}>
        <Link
          href="/installations"
          className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-white/60 px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-brand-200 hover:text-brand-deep"
        >
          <span>{t("installationHint")}</span>
          <ArrowUpRight className="size-4 shrink-0 text-brand-600 rtl:-scale-x-100" />
        </Link>
      </Section>

      <Button
        type="button"
        className="w-full lg:hidden"
        onClick={() => setOpen(false)}
      >
        {t("showResults")}
      </Button>
    </div>
  );

  return (
    <>
      <div className="lg:hidden">
        <Button
          type="button"
          variant="outline"
          onClick={() => setOpen(true)}
          className="gap-2"
        >
          <SlidersHorizontal className="size-4" />
          {t("filters")}
          {activeCount > 0 && (
            <span className="grid min-w-5 place-items-center rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </Button>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-28 rounded-3xl border border-border/70 bg-white/70 p-5 shadow-soft">
          {panel}
        </div>
      </aside>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="start" className="w-[88%] max-w-sm p-0">
          <SheetHeader className="border-b border-border/70 pe-12">
            <SheetTitle>{t("filters")}</SheetTitle>
            <SheetDescription>
              {t("filterCount", { count: activeCount })}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-5">{panel}</div>
        </SheetContent>
      </Sheet>
    </>
  );
}
