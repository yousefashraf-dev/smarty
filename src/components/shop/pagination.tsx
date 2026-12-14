import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { shopHref, type ShopFilters } from "@/lib/catalog/filters";
import { cn } from "@/lib/utils";

interface PaginationProps {
  filters: ShopFilters;
  page: number;
  pages: number;
}

function pageNumbers(page: number, pages: number): Array<number | "gap"> {
  if (pages <= 7) {
    return Array.from({ length: pages }, (_, index) => index + 1);
  }

  const values = new Set<number>([1, pages, page - 1, page, page + 1]);
  const sorted = [...values]
    .filter((value) => value >= 1 && value <= pages)
    .sort((a, b) => a - b);

  const result: Array<number | "gap"> = [];
  let previous = 0;
  for (const value of sorted) {
    if (previous && value - previous > 1) result.push("gap");
    result.push(value);
    previous = value;
  }
  return result;
}

export async function Pagination({ filters, page, pages }: PaginationProps) {
  if (pages <= 1) return null;

  const t = await getTranslations("shop");
  const items = pageNumbers(page, pages);

  return (
    <nav
      aria-label={t("pageInfo", { page, pages })}
      className="mt-12 flex flex-col items-center gap-3"
    >
      <div className="flex items-center gap-1.5">
        {page > 1 ? (
          <Link
            href={shopHref(filters, { page: page - 1 })}
            className="inline-flex h-10 items-center gap-1 rounded-full border border-border bg-white/70 px-3 text-sm font-medium text-brand-deep transition-colors hover:border-brand-300 hover:bg-surface/40"
          >
            <ChevronLeft className="size-4 rtl:-scale-x-100" />
            {t("previous")}
          </Link>
        ) : (
          <span className="inline-flex h-10 items-center gap-1 rounded-full border border-border/60 px-3 text-sm text-muted-foreground/50">
            <ChevronLeft className="size-4 rtl:-scale-x-100" />
            {t("previous")}
          </span>
        )}

        <div className="hidden items-center gap-1 sm:flex">
          {items.map((item, index) =>
            item === "gap" ? (
              <span
                key={`gap-${index}`}
                className="grid size-10 place-items-center text-sm text-muted-foreground"
              >
                …
              </span>
            ) : (
              <Link
                key={item}
                href={shopHref(filters, { page: item })}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  "grid size-10 place-items-center rounded-full text-sm font-medium transition-colors",
                  item === page
                    ? "bg-brand-deep text-white shadow-soft"
                    : "border border-transparent text-muted-foreground hover:border-border hover:bg-white/70",
                )}
              >
                {item}
              </Link>
            ),
          )}
        </div>

        <span className="px-2 text-xs text-muted-foreground sm:hidden">
          {t("pageInfo", { page, pages })}
        </span>

        {page < pages ? (
          <Link
            href={shopHref(filters, { page: page + 1 })}
            className="inline-flex h-10 items-center gap-1 rounded-full border border-border bg-white/70 px-3 text-sm font-medium text-brand-deep transition-colors hover:border-brand-300 hover:bg-surface/40"
          >
            {t("next")}
            <ChevronRight className="size-4 rtl:-scale-x-100" />
          </Link>
        ) : (
          <span className="inline-flex h-10 items-center gap-1 rounded-full border border-border/60 px-3 text-sm text-muted-foreground/50">
            {t("next")}
            <ChevronRight className="size-4 rtl:-scale-x-100" />
          </span>
        )}
      </div>
    </nav>
  );
}
