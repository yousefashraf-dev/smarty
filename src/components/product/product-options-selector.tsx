"use client";

import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  visibleOptionGroups,
  type OptionSelections,
} from "@/lib/catalog/options";
import type { ProductOptionGroup } from "@/types/models";

interface ProductOptionsSelectorProps {
  groups: ProductOptionGroup[];
  selections: OptionSelections;
  onChange: (selections: OptionSelections) => void;
  compact?: boolean;
}

export function ProductOptionsSelector({
  groups,
  selections,
  onChange,
  compact = false,
}: ProductOptionsSelectorProps) {
  const t = useTranslations("product");
  const locale = useLocale() as "ar" | "en";

  if (groups.length === 0) return null;

  const visible = visibleOptionGroups(groups, selections);

  return (
    <div className={cn("space-y-4", compact && "space-y-3")}>
      <p className="eyebrow">{t("configure")}</p>
      {visible.map((group) => (
        <div key={group.id}>
          <div className="flex items-baseline gap-2">
            <p className="text-xs font-semibold text-brand-deep">
              {group.label[locale] || group.label.en}
              {!group.required && (
                <span className="ms-1.5 text-[10px] font-normal text-muted-foreground">
                  {t("optional")}
                </span>
              )}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {group.values.find((value) => value.id === selections[group.key])
                ?.label[locale] ?? ""}
            </p>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {group.values.map((value) => {
              const active = selections[group.key] === value.id;
              return (
                <button
                  key={value.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...selections, [group.key]: value.id })}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-brand-500 bg-brand-500 text-white"
                      : "border-border/70 bg-white/70 text-muted-foreground hover:border-brand-300 hover:text-brand-deep",
                  )}
                >
                  {value.label[locale] || value.label.en}
                  {value.priceDelta > 0 && (
                    <span className="ms-1 text-[10px] opacity-90">
                      +<bdi>{formatPrice(value.priceDelta, locale)}</bdi>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
