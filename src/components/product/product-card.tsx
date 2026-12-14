"use client";

import { useState } from "react";
import Image from "next/image";
import { Eye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { formatPrice, pickLocalized, type AppLocale } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart";
import type { ProductCardData, ProductDetailData } from "@/lib/catalog/view";
import { ProductQuickView } from "@/components/product/product-quick-view";

interface ProductCardProps {
  product: ProductCardData;
  detail?: ProductDetailData;
  className?: string;
}

const addButtonClass =
  "shrink-0 rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-brand-700 transition-all duration-200 hover:border-brand-600 hover:bg-brand-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-40";

export function ProductCard({ product, detail, className }: ProductCardProps) {
  const t = useTranslations("product");
  const locale = useLocale() as AppLocale;
  const addLine = useCartStore((state) => state.addLine);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const name = pickLocalized(product.name, locale);
  const brand = pickLocalized(product.brandName, locale);
  const { price, quickAdd } = product;
  const outOfStock = !price.inStock;
  const lowStock =
    !outOfStock &&
    product.trackInventory &&
    product.totalStock > 0 &&
    product.totalStock <= product.lowStockThreshold;

  function openCart() {
    window.dispatchEvent(new Event("smarty:open-cart"));
  }

  function handleQuickAdd() {
    if (!quickAdd?.inStock) return;

    addLine({
      productId: product.id,
      variantId: quickAdd.variantId,
      slug: product.slug,
      name: product.name,
      brandName: product.brandName,
      image: product.image,
      color: quickAdd.color
        ? { name: quickAdd.color.name, hex: quickAdd.color.hex }
        : null,
      sku: quickAdd.sku,
      unitPrice: quickAdd.unitPrice,
      originalUnitPrice: quickAdd.originalUnitPrice,
      quantity: 1,
      maxQuantity: Math.max(1, quickAdd.maxQuantity),
    });

    toast.success(t("added"), {
      description: name,
      action: { label: t("viewCart"), onClick: openCart },
    });
  }

  const triggerClassName =
    "absolute inset-0 block text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50";

  const imageBlock = (
    <>
      <Image
        src={product.image}
        alt={name}
        fill
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        className={cn(
          "object-contain p-6 transition-all duration-700 ease-luxury group-hover:scale-[1.05] sm:p-8",
          product.hoverImage && "group-hover:opacity-0",
          outOfStock && "opacity-50",
        )}
      />
      {product.hoverImage && (
        <Image
          src={product.hoverImage}
          alt=""
          aria-hidden="true"
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={cn(
            "object-contain p-6 opacity-0 transition-all duration-700 ease-luxury group-hover:scale-[1.05] group-hover:opacity-100 sm:p-8",
            outOfStock && "opacity-0",
          )}
        />
      )}
    </>
  );

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-white transition-all duration-300 ease-luxury hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative">
        <div className="relative aspect-square overflow-hidden bg-white">
          {detail ? (
            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              className={triggerClassName}
              aria-label={`${t("openQuickView")}: ${name}`}
              aria-haspopup="dialog"
            >
              {imageBlock}
              <span className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-1.5 bg-brand-deep/90 px-3 py-2.5 text-[11px] font-medium text-white transition-transform duration-300 group-hover:translate-y-0">
                <Eye className="size-3.5" />
                {t("quickViewHint")}
              </span>
            </button>
          ) : (
            <Link
              href={`/product/${product.slug}`}
              className={triggerClassName}
              aria-label={name}
            >
              {imageBlock}
            </Link>
          )}
        </div>

        {price.onSale && price.discountPercent > 0 && (
          <span className="pointer-events-none absolute start-3 top-3 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
            <bdi dir="ltr">-{price.discountPercent}%</bdi>
          </span>
        )}

        {product.newArrival && !outOfStock && (
          <span className="pointer-events-none absolute end-0 top-0 rounded-bl-xl bg-brand-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white shadow-sm">
            {t("new")}
          </span>
        )}

        {outOfStock && (
          <span className="pointer-events-none absolute end-3 top-3 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-sm backdrop-blur">
            {t("outOfStock")}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col border-t border-border/40 p-3 sm:p-4">
        {brand && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {brand}
          </p>
        )}

        {detail ? (
          <button
            type="button"
            onClick={() => setQuickViewOpen(true)}
            className="mt-1.5 text-start"
          >
            <h3 className="line-clamp-2 min-h-[2.75rem] text-[13px] font-medium leading-snug text-foreground transition-colors group-hover:text-brand-700 sm:text-sm">
              {name}
            </h3>
          </button>
        ) : (
          <Link href={`/product/${product.slug}`} className="mt-1.5">
            <h3 className="line-clamp-2 min-h-[2.75rem] text-[13px] font-medium leading-snug text-foreground transition-colors group-hover:text-brand-700 sm:text-sm">
              {name}
            </h3>
          </Link>
        )}

        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {price.hasRange && (
              <span className="text-[11px] text-muted-foreground">
                {t("from")}
              </span>
            )}
            <p className="text-base font-bold tabular-nums text-brand-deep">
              {formatPrice(price.min, locale)}
              {price.hasRange && (
                <span className="text-sm font-medium text-muted-foreground">
                  {" "}
                  – {formatPrice(price.max, locale)}
                </span>
              )}
            </p>
            {price.onSale && price.originalMin > price.min && (
              <p className="text-[11px] text-muted-foreground line-through">
                {formatPrice(price.originalMin, locale)}
              </p>
            )}
          </div>

          {lowStock && (
            <p className="mt-1 text-[11px] font-semibold text-amber-700">
              {t("lowStock", { count: product.totalStock })}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between gap-2">
            {product.colors.length > 0 ? (
              <div className="flex items-center gap-1.5">
                {product.colors.slice(0, 4).map((color) => (
                  <span
                    key={color.key}
                    title={pickLocalized(color.name, locale)}
                    className="size-3.5 rounded-full border border-black/20"
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
                {product.colors.length > 4 && (
                  <span className="text-[10px] text-muted-foreground">
                    +{product.colors.length - 4}
                  </span>
                )}
              </div>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-1.5">
              {quickAdd?.inStock ? (
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className={addButtonClass}
                  aria-label={`${t("add")} ${name}`}
                >
                  {t("add")}
                </button>
              ) : (
                <Link
                  href={`/product/${product.slug}`}
                  className={addButtonClass}
                  aria-label={`${t("add")} ${name}`}
                >
                  {t("add")}
                </Link>
              )}

            </div>
          </div>
        </div>
      </div>

      {detail && (
        <ProductQuickView
          product={detail}
          open={quickViewOpen}
          onOpenChange={setQuickViewOpen}
        />
      )}
    </article>
  );
}
