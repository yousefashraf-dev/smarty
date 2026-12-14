"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { formatPrice, pickLocalized, type AppLocale } from "@/lib/format";
import { clientEnv } from "@/lib/env";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { whatsappHref } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import type { ProductDetailData } from "@/lib/catalog/view";
import type { ProductImage } from "@/types/models";
import { useCartStore } from "@/stores/cart";
import {
  buildOptionSku,
  defaultOptionSelections,
  optionPriceDelta,
  optionSummary,
  selectedOptions,
  type OptionSelections,
} from "@/lib/catalog/options";
import { ProductOptionsSelector } from "@/components/product/product-options-selector";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProductQuickViewProps {
  product: ProductDetailData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function imagesForVariant(
  images: ProductImage[],
  variantId: string | null,
): ProductImage[] {
  const base = [...images]
    .filter((image) => !image.variantId)
    .sort(
      (a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.order - b.order,
    );
  const variantImages = variantId
    ? [...images]
        .filter((image) => image.variantId === variantId)
        .sort(
          (a, b) =>
            Number(b.isPrimary) - Number(a.isPrimary) || a.order - b.order,
        )
    : [];

  if (variantImages.length > 0) return [...variantImages, ...base];
  if (base.length > 0) return base;
  return [...images].sort((a, b) => a.order - b.order);
}

export function ProductQuickView({
  product,
  open,
  onOpenChange,
}: ProductQuickViewProps) {
  const t = useTranslations("product");
  const locale = useLocale() as AppLocale;
  const settings = useSiteSettings();
  const addLine = useCartStore((state) => state.addLine);

  const initialVariant = useMemo(
    () =>
      product.variants.find((variant) => variant.inStock) ??
      product.variants[0] ??
      null,
    [product.variants],
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    initialVariant?.id ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [selections, setSelections] = useState<OptionSelections>(() =>
    defaultOptionSelections(product.optionGroups),
  );

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    null;

  const name = pickLocalized(product.name, locale);
  const images = useMemo(
    () => imagesForVariant(product.images, selectedVariantId),
    [product.images, selectedVariantId],
  );

  useEffect(() => {
    setActiveImage(0);
  }, [selectedVariantId]);

  useEffect(() => {
    if (!open) {
      setQuantity(1);
      setSelectedVariantId(initialVariant?.id ?? null);
      setSelections(defaultOptionSelections(product.optionGroups));
    }
  }, [open, initialVariant?.id, product.optionGroups]);

  const chosenOptions = useMemo(
    () => selectedOptions(product.optionGroups, selections),
    [product.optionGroups, selections],
  );
  const optionsDelta = optionPriceDelta(chosenOptions);
  const optionsSummary = optionSummary(chosenOptions, locale);
  const resolvedSku = buildOptionSku(
    selectedVariant?.sku ?? product.baseSku,
    chosenOptions,
  );

  const unitPrice = (selectedVariant?.unitPrice ?? product.price.min) + optionsDelta;
  const originalPrice =
    (selectedVariant?.originalUnitPrice ?? product.price.originalMin) + optionsDelta;
  const discountPercent =
    selectedVariant?.discountPercent ?? product.price.discountPercent;
  const onSale = originalPrice > unitPrice;

  const stock = selectedVariant ? selectedVariant.stock : product.price.totalStock;
  const inStock = selectedVariant
    ? selectedVariant.inStock
    : product.price.inStock && (product.trackInventory ? stock > 0 : true);
  const maxQuantity = product.trackInventory ? Math.max(0, stock) : 99;

  const currentImage = images[activeImage] ?? images[0] ?? null;
  const currentImageAlt = currentImage
    ? pickLocalized(currentImage.alt, locale) || name
    : name;

  const variantLabel = selectedVariant
    ? pickLocalized(selectedVariant.name, locale)
    : "";

  const productUrl = `${clientEnv.siteUrl}/${locale}/product/${product.slug}`;
  const optionsLine = optionsSummary ? `\n${t("selectedOptions")}: ${optionsSummary}` : "";
  const whatsappMessage =
    locale === "ar"
      ? `مرحباً سمارتي، عايز أطلب:\n${name}${variantLabel ? ` (${variantLabel})` : ""}${optionsLine}\nالكمية: ${quantity}\nالسعر: ${formatPrice(unitPrice * quantity, locale)}\n${productUrl}`
      : `Hello Smarty, I'd like to order:\n${name}${variantLabel ? ` (${variantLabel})` : ""}${optionsLine}\nQuantity: ${quantity}\nPrice: ${formatPrice(unitPrice * quantity, locale)}\n${productUrl}`;
  const whatsappUrl = whatsappHref(whatsappMessage, settings.whatsappNumber);

  function selectVariant(variantId: string) {
    setSelectedVariantId(variantId);
    setQuantity(1);
  }

  function stepQuantity(delta: number) {
    setQuantity((value) =>
      Math.min(Math.max(1, value + delta), Math.max(1, maxQuantity)),
    );
  }

  function openCart() {
    window.dispatchEvent(new Event("smarty:open-cart"));
  }

  function handleAddToCart() {
    if (!inStock) return;

    addLine({
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      slug: product.slug,
      name: product.name,
      brandName: product.brandName,
      image: currentImage?.url ?? "/images/seed/products/switch-1.svg",
      color: selectedVariant
        ? { name: selectedVariant.name, hex: selectedVariant.hex }
        : null,
      sku: resolvedSku,
      unitPrice,
      originalUnitPrice: originalPrice,
      quantity,
      maxQuantity: Math.max(1, maxQuantity),
      options: chosenOptions.map((option) => ({
        groupKey: option.groupKey,
        groupLabel: option.groupLabel,
        valueId: option.valueId,
        valueLabel: option.valueLabel,
        priceDelta: option.priceDelta,
        skuSuffix: option.skuSuffix,
      })),
    });

    toast.success(t("added"), {
      description: name,
      action: { label: t("viewCart"), onClick: openCart },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] max-w-5xl overflow-y-auto rounded-3xl border-white/70 bg-white/80 p-0 shadow-glass backdrop-blur-2xl sm:w-[calc(100%-3rem)]">
        <DialogTitle className="sr-only">{name}</DialogTitle>
        <DialogDescription className="sr-only">
          {pickLocalized(product.shortDescription, locale)}
        </DialogDescription>

        <div className="grid md:grid-cols-[1.02fr_0.98fr]">
          <div className="p-3 sm:p-5">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-white/70 bg-[radial-gradient(circle_at_30%_18%,#ffffff,#f5f5f7_58%,#fbfbfd)]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentImage?.id ?? "empty"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  {currentImage ? (
                    <Image
                      src={currentImage.url}
                      alt={currentImageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 46vw"
                      className="object-contain p-8 sm:p-12"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-sm text-muted-foreground">
                      {name}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImage((index) =>
                        index === 0 ? images.length - 1 : index - 1,
                      )
                    }
                    className="absolute start-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-white/80 text-foreground shadow-soft backdrop-blur transition-colors hover:bg-white"
                    aria-label={t("gallery")}
                  >
                    <ChevronLeft className="size-4 rtl:-scale-x-100" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImage((index) =>
                        index === images.length - 1 ? 0 : index + 1,
                      )
                    }
                    className="absolute end-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-white/80 text-foreground shadow-soft backdrop-blur transition-colors hover:bg-white"
                    aria-label={t("gallery")}
                  >
                    <ChevronRight className="size-4 rtl:-scale-x-100" />
                  </button>
                </>
              )}

              {onSale && discountPercent > 0 && (
                <span className="absolute start-3 top-3 rounded-full bg-brand-600 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
                  <bdi dir="ltr">-{discountPercent}%</bdi>
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`${t("gallery")} ${index + 1}`}
                    aria-current={index === activeImage}
                    className={cn(
                      "relative size-14 shrink-0 overflow-hidden rounded-xl border bg-white/80 transition-all sm:size-16",
                      index === activeImage
                        ? "border-brand-500 ring-1 ring-brand-400"
                        : "border-white/70 hover:border-brand-300",
                    )}
                  >
                    <Image
                      src={image.url}
                      alt={pickLocalized(image.alt, locale) || name}
                      fill
                      sizes="64px"
                      className="object-contain p-1.5"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4 border-t border-white/60 p-4 sm:p-6 md:border-s md:border-t-0">
            <div className="flex flex-wrap items-center gap-2 pe-8">
              {product.brandName.ar || product.brandName.en ? (
                <span className="eyebrow">{pickLocalized(product.brandName, locale)}</span>
              ) : null}
              {onSale && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
                  {t("off", { percent: discountPercent })}
                </span>
              )}
            </div>

            <h2 className="font-display text-2xl font-semibold leading-tight text-brand-deep sm:text-3xl">
              {name}
            </h2>

            <p className="line-clamp-3 text-sm leading-relaxed text-muted-ink">
              {pickLocalized(product.shortDescription, locale)}
            </p>

            <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
              <p className="text-2xl font-semibold tabular-nums text-brand-700">
                {formatPrice(unitPrice, locale)}
              </p>
              {onSale && (
                <p className="pb-1 text-sm text-muted-foreground line-through">
                  {formatPrice(originalPrice, locale)}
                </p>
              )}
              {onSale && (
                <p className="pb-1 text-xs font-medium text-brand-700">
                  {t("save", {
                    amount: formatPrice(originalPrice - unitPrice, locale),
                  })}
                </p>
              )}
            </div>

            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  inStock ? "bg-brand-500" : "bg-destructive",
                )}
              />
              {!inStock
                ? t("outOfStock")
                : product.trackInventory && maxQuantity <= 5
                  ? t("lowStock", { count: maxQuantity })
                  : t("inStock")}
            </p>

            {product.hasVariants && product.variants.length > 0 && (
              <div>
                <div className="flex items-baseline gap-2.5">
                  <p className="eyebrow">{t("selectColor")}</p>
                  {variantLabel && (
                    <p className="text-xs text-foreground">{variantLabel}</p>
                  )}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const selected = variant.id === selectedVariantId;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => selectVariant(variant.id)}
                        aria-pressed={selected}
                        title={pickLocalized(variant.name, locale)}
                        className={cn(
                          "relative grid size-9 place-items-center rounded-full border border-black/20 transition-all",
                          selected
                            ? "ring-1 ring-brand-500 ring-offset-2 ring-offset-white"
                            : "hover:border-black/40",
                          !variant.inStock && "opacity-40",
                        )}
                      >
                        <span
                          className="size-full rounded-full"
                          style={{ backgroundColor: variant.hex }}
                        />
                        <span className="sr-only">
                          {pickLocalized(variant.name, locale)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {product.optionGroups.length > 0 && (
              <div className="rounded-2xl border border-border/60 bg-white/50 p-3">
                <ProductOptionsSelector
                  groups={product.optionGroups}
                  selections={selections}
                  onChange={(next) => {
                    setSelections(next);
                    setQuantity(1);
                  }}
                  compact
                />
              </div>
            )}

            <div className="mt-1 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="inline-flex h-12 items-center rounded-full border border-border/70 bg-white/80">
                <button
                  type="button"
                  onClick={() => stepQuantity(-1)}
                  disabled={quantity <= 1}
                  className="grid size-12 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                  aria-label={t("quantity")}
                >
                  <Minus className="size-4" />
                </button>
                <span className="min-w-8 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => stepQuantity(1)}
                  disabled={quantity >= maxQuantity}
                  className="grid size-12 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                  aria-label={t("quantity")}
                >
                  <Plus className="size-4" />
                </button>
              </div>

              <Button
                type="button"
                size="lg"
                className="flex-1"
                disabled={!inStock}
                onClick={handleAddToCart}
              >
                {t("addToCart")}
              </Button>
            </div>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full gap-2 border-white/70 bg-white/70"
            >
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-4" />
                {t("askOnWhatsapp")}
              </a>
            </Button>

            <div className="grid gap-2 rounded-2xl border border-white/60 bg-white/50 p-3 text-[11px] text-muted-foreground sm:grid-cols-3">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 shrink-0 text-brand-600" />
                {t("warranty")}
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="size-3.5 shrink-0 text-brand-600" />
                {t("deliveryAcross")}
              </span>
              <span className="flex items-center gap-1.5">
                <Wrench className="size-3.5 shrink-0 text-brand-600" />
                {t("installSupport")}
              </span>
            </div>

            <Link
              href={`/product/${product.slug}`}
              onClick={() => onOpenChange(false)}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-deep"
            >
              {t("viewFull")}
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
