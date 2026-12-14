"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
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

interface ProductDetailProps {
  product: ProductDetailData;
}

function imagesForVariant(
  images: ProductImage[],
  variantId: string | null,
): ProductImage[] {
  const base = [...images]
    .filter((image) => !image.variantId)
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.order - b.order);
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

export function ProductDetail({ product }: ProductDetailProps) {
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
  const touchStartX = useRef<number | null>(null);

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

  const stock = selectedVariant
    ? selectedVariant.stock
    : product.price.totalStock;
  const inStock = selectedVariant
    ? selectedVariant.inStock
    : product.price.inStock && (product.trackInventory ? stock > 0 : true);
  const maxQuantity = product.trackInventory ? Math.max(0, stock) : 99;

  const currentImage = images[activeImage] ?? images[0] ?? null;
  const currentImageAlt = currentImage
    ? pickLocalized(currentImage.alt, locale) || name
    : name;

  function selectVariant(variantId: string) {
    setSelectedVariantId(variantId);
    setQuantity(1);
  }

  function stepQuantity(delta: number) {
    setQuantity((value) =>
      Math.min(Math.max(1, value + delta), Math.max(1, maxQuantity)),
    );
  }

  function stepImage(delta: number) {
    if (images.length < 2) return;
    setActiveImage((index) =>
      (index + delta + images.length) % images.length,
    );
  }

  function handleTouchStart(event: React.TouchEvent) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: React.TouchEvent) {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null) return;
    const end = event.changedTouches[0]?.clientX ?? start;
    const distance = end - start;
    if (Math.abs(distance) < 40) return;
    stepImage(distance < 0 ? 1 : -1);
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

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="self-start lg:sticky lg:top-28">
          <div
            className="relative aspect-square overflow-hidden rounded-3xl border border-white/70 bg-[radial-gradient(circle_at_35%_18%,#ffffff,#f5f5f7_58%,#fbfbfd)] shadow-soft"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentImage?.id ?? "empty"}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                {currentImage ? (
                  <Image
                    src={currentImage.url}
                    alt={currentImageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-contain p-8 sm:p-14"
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
                  onClick={() => stepImage(-1)}
                  className="absolute start-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-white/80 text-foreground shadow-soft backdrop-blur transition-colors hover:bg-white"
                  aria-label={t("gallery")}
                >
                  <ChevronLeft className="size-4 rtl:-scale-x-100" />
                </button>
                <button
                  type="button"
                  onClick={() => stepImage(1)}
                  className="absolute end-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-white/80 text-foreground shadow-soft backdrop-blur transition-colors hover:bg-white"
                  aria-label={t("gallery")}
                >
                  <ChevronRight className="size-4 rtl:-scale-x-100" />
                </button>
              </>
            )}

            {onSale && discountPercent > 0 && (
              <span className="absolute start-4 top-4 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold text-white shadow-sm">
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
                    "relative size-16 shrink-0 overflow-hidden rounded-xl border bg-white/80 transition-all sm:size-20",
                    index === activeImage
                      ? "border-brand-500 ring-1 ring-brand-400"
                      : "border-white/70 hover:border-brand-300",
                  )}
                >
                  <Image
                    src={image.url}
                    alt={pickLocalized(image.alt, locale) || name}
                    fill
                    sizes="80px"
                    className="object-contain p-2"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-white/70 bg-white/65 p-5 shadow-soft backdrop-blur-sm sm:p-7 lg:sticky lg:top-28 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            {product.brandName.ar || product.brandName.en ? (
              product.brandSlug ? (
                <Link
                  href={`/shop?brand=${product.brandSlug}`}
                  className="eyebrow transition-colors hover:text-brand-700"
                >
                  {pickLocalized(product.brandName, locale)}
                </Link>
              ) : (
                <span className="eyebrow">
                  {pickLocalized(product.brandName, locale)}
                </span>
              )
            ) : null}
            {onSale && (
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
                {t("off", { percent: discountPercent })}
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl font-semibold leading-[1.15] text-brand-deep sm:text-4xl">
            {name}
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-ink sm:text-base">
            {pickLocalized(product.shortDescription, locale)}
          </p>

          <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-1">
            <p className="text-3xl font-semibold tabular-nums text-brand-700">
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

          <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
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
            <div className="mt-6">
              <div className="flex items-baseline gap-2.5">
                <p className="eyebrow">{t("selectColor")}</p>
                {variantLabel && (
                  <p className="text-xs text-foreground">{variantLabel}</p>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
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
                        "relative grid size-10 place-items-center rounded-full border border-black/20 transition-all",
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
                      {!variant.inStock && (
                        <span className="absolute inset-0 rounded-full bg-[linear-gradient(135deg,transparent_46%,#1d1d1f_47%,#1d1d1f_53%,transparent_54%)]" />
                      )}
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
            <div className="mt-6 rounded-2xl border border-border/60 bg-white/50 p-4">
              <ProductOptionsSelector
                groups={product.optionGroups}
                selections={selections}
                onChange={(next) => {
                  setSelections(next);
                  setQuantity(1);
                }}
              />
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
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
            className="mt-3 w-full gap-2 border-white/70 bg-white/70"
          >
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" />
              {t("askOnWhatsapp")}
            </a>
          </Button>

          <div className="mt-5 grid gap-2.5 rounded-2xl border border-white/60 bg-white/50 p-3.5 text-xs text-muted-foreground sm:grid-cols-3">
            <span className="flex items-center gap-2">
              <ShieldCheck className="size-4 shrink-0 text-brand-600" />
              {t("warranty")}
            </span>
            <span className="flex items-center gap-2">
              <Truck className="size-4 shrink-0 text-brand-600" />
              {t("deliveryAcross")}
            </span>
            <span className="flex items-center gap-2">
              <Wrench className="size-4 shrink-0 text-brand-600" />
              {t("installSupport")}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
            <div className="border-b border-border/60 pb-3">
              <dt className="text-muted-foreground">{t("sku")}</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {resolvedSku}
              </dd>
            </div>
            {product.categoryName.ar || product.categoryName.en ? (
              <div className="border-b border-border/60 pb-3">
                <dt className="text-muted-foreground">{t("category")}</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {product.categorySlug ? (
                    <Link
                      href={`/shop?category=${product.categorySlug}`}
                      className="hover:text-brand-700"
                    >
                      {pickLocalized(product.categoryName, locale)}
                    </Link>
                  ) : (
                    pickLocalized(product.categoryName, locale)
                  )}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
        <div className="rounded-3xl border border-white/70 bg-white/60 p-5 shadow-soft backdrop-blur-sm sm:p-7">
          <h2 className="font-display text-xl font-semibold text-brand-deep">
            {t("description")}
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-ink">
            {pickLocalized(product.description, locale)}
          </p>

          {product.specs.length > 0 && (
            <>
              <h2 className="mt-8 font-display text-xl font-semibold text-brand-deep">
                {t("specs")}
              </h2>
              <dl className="mt-3 divide-y divide-border/60 rounded-2xl border border-white/60 bg-white/50 px-4">
                {product.specs.map((spec) => (
                  <div
                    key={spec.id}
                    className="grid grid-cols-2 gap-3 py-3 text-sm"
                  >
                    <dt className="text-muted-foreground">
                      {pickLocalized(spec.label, locale)}
                    </dt>
                    <dd className="font-medium text-foreground">
                      {pickLocalized(spec.value, locale)}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          {product.highlights.length > 0 && (
            <section className="mt-8">
              <h2 className="font-display text-xl font-semibold text-brand-deep">
                {t("highlights")}
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {product.highlights.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2 rounded-xl border border-border/60 bg-white/50 px-3 py-2 text-sm text-muted-ink"
                  >
                    <Check className="mt-0.5 size-4 shrink-0 text-brand-600" />
                    <span>{pickLocalized(item.text, locale)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {product.applications.length > 0 && (
            <section className="mt-8">
              <h2 className="font-display text-xl font-semibold text-brand-deep">
                {t("applications")}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.applications.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-full border border-border/60 bg-white/60 px-3 py-1 text-xs text-muted-foreground"
                  >
                    {pickLocalized(item.text, locale)}
                  </span>
                ))}
              </div>
            </section>
          )}

          {(product.howItWorks || product.installationTips) && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {product.howItWorks && (
                <section className="rounded-2xl border border-border/60 bg-white/50 p-4">
                  <h2 className="text-sm font-semibold text-brand-deep">
                    {t("howItWorks")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-ink">
                    {pickLocalized(product.howItWorks, locale)}
                  </p>
                </section>
              )}
              {product.installationTips && (
                <section className="rounded-2xl border border-border/60 bg-white/50 p-4">
                  <h2 className="text-sm font-semibold text-brand-deep">
                    {t("installationTips")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-ink">
                    {pickLocalized(product.installationTips, locale)}
                  </p>
                </section>
              )}
            </div>
          )}

          {product.featureSections.length > 0 && (
            <section className="mt-8 space-y-4">
              <h2 className="font-display text-xl font-semibold text-brand-deep">
                {t("features")}
              </h2>
              {product.featureSections.map((section) => (
                <div
                  key={section.id}
                  className="overflow-hidden rounded-2xl border border-border/60 bg-white/50"
                >
                  {section.image && (
                    <div className="relative aspect-[16/7] bg-muted">
                      <Image
                        src={section.image.url}
                        alt={
                          pickLocalized(section.image.alt, locale) ||
                          pickLocalized(section.title, locale)
                        }
                        fill
                        sizes="(max-width: 1024px) 100vw, 60vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-semibold text-brand-deep">
                      {pickLocalized(section.title, locale)}
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted-ink">
                      {pickLocalized(section.body, locale)}
                    </p>
                  </div>
                </div>
              ))}
            </section>
          )}

          {product.faqs.length > 0 && (
            <section className="mt-8">
              <h2 className="font-display text-xl font-semibold text-brand-deep">
                {t("faqs")}
              </h2>
              <div className="mt-3 divide-y divide-border/60 rounded-2xl border border-border/60 bg-white/50 px-4">
                {product.faqs.map((faq) => (
                  <details key={faq.id} className="group py-3">
                    <summary className="cursor-pointer list-none text-sm font-semibold text-brand-deep">
                      {pickLocalized(faq.question, locale)}
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-muted-ink">
                      {pickLocalized(faq.answer, locale)}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-white/70 bg-white/60 p-5 shadow-soft backdrop-blur-sm">
            <h2 className="text-sm font-semibold text-brand-deep">
              {t("whatsInBox")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-ink">
              {pickLocalized(product.whatsInBox, locale)}
            </p>
          </div>

          <div className="rounded-3xl border border-white/70 bg-white/60 p-5 shadow-soft backdrop-blur-sm">
            <h2 className="text-sm font-semibold text-brand-deep">
              {t("warranty")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-ink">
              {pickLocalized(product.warranty, locale)}
            </p>
          </div>

          <div className="rounded-3xl border border-border/70 bg-white/60 p-5 shadow-soft">
            <h2 className="text-sm font-semibold text-brand-deep">
              {t("installationCta")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-ink">
              {t("installationNote")}
            </p>
            <Button asChild variant="outline" size="sm" className="mt-3 w-full">
              <Link href="/installations">{t("installationCta")}</Link>
            </Button>
          </div>

          <div className="rounded-3xl border border-brand-200/70 bg-brand-50/70 p-5 shadow-soft">
            <p className="text-sm leading-relaxed text-foreground">
              {t("consult")}
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
            >
              {t("askOnWhatsapp")}
              <MessageCircle className="size-3.5" />
            </a>
          </div>
        </div>
      </div>

      <div className="h-24 lg:hidden" />

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-900/10 glass-strong px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">{name}</p>
            <p className="text-lg font-semibold tabular-nums text-brand-deep">
              {formatPrice(unitPrice * quantity, locale)}
            </p>
          </div>
          <Button
            type="button"
            size="lg"
            disabled={!inStock}
            onClick={handleAddToCart}
          >
            {t("addToCart")}
          </Button>
        </div>
      </div>
    </>
  );
}
