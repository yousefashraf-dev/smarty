"use client";

import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  cartCount,
  cartSavings,
  cartSubtotal,
  useCartStore,
} from "@/stores/cart";
import { formatPrice, pickLocalized, type AppLocale } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const t = useTranslations("cart");
  const locale = useLocale() as AppLocale;
  const lines = useCartStore((state) => state.lines);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeLine = useCartStore((state) => state.removeLine);

  const count = cartCount(lines);
  const subtotal = cartSubtotal(lines);
  const savings = cartSavings(lines);
  const currency = locale === "ar" ? "ج.م" : "EGP";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="end" className="w-full max-w-md border-s-white/60 bg-white/70 p-0 backdrop-blur-2xl">
        <SheetHeader className="border-b border-brand-900/10 pe-14">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="size-5 text-brand-600" />
            {t("title")}
          </SheetTitle>
          <SheetDescription>{t("items", { count })}</SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="grid size-20 place-items-center rounded-full bg-brand-50">
              <ShoppingBag className="size-9 text-brand-700" />
            </div>
            <div className="space-y-1">
              <p className="font-display text-lg font-semibold">
                {t("empty")}
              </p>
              <p className="text-sm text-muted-foreground">
                {t("emptyDescription")}
              </p>
            </div>
            <Button asChild variant="default" onClick={() => onOpenChange(false)}>
              <Link href="/shop">{t("emptyCta")}</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-3">
              <ul className="space-y-4">
                {lines.map((line) => {
                  const name = pickLocalized(line.name, locale);
                  const colorName = line.color
                    ? pickLocalized(line.color.name, locale)
                    : null;

                  return (
                    <li
                      key={line.key}
                      className="flex gap-3 rounded-2xl border border-white/60 bg-white/60 p-3 backdrop-blur-sm"
                    >
                      <Link
                        href={`/product/${line.slug}`}
                        onClick={() => onOpenChange(false)}
                        className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted"
                      >
                        <Image
                          src={line.image}
                          alt={name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/product/${line.slug}`}
                              onClick={() => onOpenChange(false)}
                              className="line-clamp-2 text-sm font-semibold leading-snug hover:text-brand-700"
                            >
                              {name}
                            </Link>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {pickLocalized(line.brandName, locale)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeLine(line.key)}
                            className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                            aria-label={t("remove")}
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>

                        {line.color && colorName && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span
                              className="inline-block size-3 rounded-full border border-black/10"
                              style={{ backgroundColor: line.color.hex }}
                            />
                            {colorName}
                          </p>
                        )}

                        {(line.options ?? []).length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {(line.options ?? []).map((option) => (
                              <span
                                key={`${option.groupKey}:${option.valueId}`}
                                className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
                              >
                                {pickLocalized(option.valueLabel, locale)}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-border bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(line.key, line.quantity - 1)
                              }
                              disabled={line.quantity <= 1}
                              className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:text-brand-700 disabled:opacity-40"
                              aria-label={t("quantity")}
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="min-w-6 text-center text-sm font-semibold tabular-nums">
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(line.key, line.quantity + 1)
                              }
                              disabled={line.quantity >= line.maxQuantity}
                              className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:text-brand-700 disabled:opacity-40"
                              aria-label={t("quantity")}
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>

                          <div className="text-end">
                            {line.unitPrice < line.originalUnitPrice && (
                              <p className="text-[11px] text-muted-foreground line-through">
                                {formatPrice(
                                  line.originalUnitPrice * line.quantity,
                                  locale,
                                  currency,
                                )}
                              </p>
                            )}
                            <p className="text-sm font-semibold text-brand-deep">
                              {formatPrice(
                                line.unitPrice * line.quantity,
                                locale,
                                currency,
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <SheetFooter className="border-t border-brand-900/10 bg-white/60 backdrop-blur-sm">
              <div className="space-y-1.5">
                {savings > 0 && (
                  <div className="flex items-center justify-between text-sm text-brand-700">
                    <span>{locale === "ar" ? "وفّرت" : "You save"}</span>
                    <span className="font-semibold">
                      {formatPrice(savings, locale, currency)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t("subtotal")}</span>
                  <span className="font-display text-xl font-semibold text-brand-deep">
                    {formatPrice(subtotal, locale, currency)}
                  </span>
                </div>
              </div>

              <Separator className="my-1" />

              <Button asChild size="lg" className="w-full">
                <Link href="/cart" onClick={() => onOpenChange(false)}>
                  {t("viewCart")}
                </Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
