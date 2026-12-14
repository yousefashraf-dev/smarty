"use client";

import { useState } from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, Wrench } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { whatsappHref } from "@/lib/whatsapp";
import { formatPrice, pickLocalized, type AppLocale } from "@/lib/format";
import { INSTALLATION_FEE_PERCENT } from "@/lib/constants";
import {
  cartCount,
  cartSavings,
  cartSubtotal,
  useCartStore,
} from "@/stores/cart";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const EGYPT_MOBILE = /^01[0125]\d{8}$/;

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="space-y-1.5">
      <span className="block text-xs font-medium text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

export function CartCheckout() {
  const t = useTranslations("cart");
  const locale = useLocale() as AppLocale;
  const settings = useSiteSettings();
  const lines = useCartStore((state) => state.lines);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeLine = useCartStore((state) => state.removeLine);

  const [withInstallation, setWithInstallation] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const count = cartCount(lines);
  const subtotal = cartSubtotal(lines);
  const savings = cartSavings(lines);
  const installationFee = withInstallation
    ? Math.round((subtotal * INSTALLATION_FEE_PERCENT) / 100)
    : 0;
  const total = subtotal + installationFee;
  const currency = locale === "ar" ? "ج.م" : "EGP";

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (lines.length === 0) {
      setError(t("validationCart"));
      return;
    }
    if (!name.trim()) {
      setError(t("validationName"));
      return;
    }
    if (!EGYPT_MOBILE.test(phone.trim())) {
      setError(t("validationPhone"));
      return;
    }

    const productLines = lines.map((line, index) => {
      const name = pickLocalized(line.name, locale);
      const color = line.color
        ? ` (${pickLocalized(line.color.name, locale)})`
        : "";
      const options = (line.options ?? [])
        .map((option) => pickLocalized(option.valueLabel, locale))
        .filter(Boolean)
        .join(" · ");
      const optionsText = options ? ` [${options}]` : "";
      return `${index + 1}) ${name}${color}${optionsText} × ${line.quantity} = ${formatPrice(
        line.unitPrice * line.quantity,
        locale,
        currency,
      )}`;
    });

    const summaryLines =
      locale === "ar"
        ? [
            t("invoiceTitle"),
            "",
            `— ${t("invoiceProducts")} —`,
            ...productLines,
            "",
            `— ${t("total")} —`,
            `${t("productsTotal")}: ${formatPrice(subtotal, locale, currency)}`,
            `${t("installation")}: ${
              withInstallation
                ? `${t("invoiceInstallationYes")} (${INSTALLATION_FEE_PERCENT}%) — ${formatPrice(
                    installationFee,
                    locale,
                    currency,
                  )}`
                : t("invoiceInstallationNo")
            }`,
            `${t("total")}: ${formatPrice(total, locale, currency)}`,
            "",
            `— ${t("invoiceCustomer")} —`,
            `${t("name")}: ${name.trim()}`,
            `${t("phone")}: ${phone.trim()}`,
            `${t("address")}: ${address.trim() || "—"}`,
            `${t("notes")}: ${notes.trim() || "—"}`,
          ]
        : [
            t("invoiceTitle"),
            "",
            `— ${t("invoiceProducts")} —`,
            ...productLines,
            "",
            `— ${t("total")} —`,
            `${t("productsTotal")}: ${formatPrice(subtotal, locale, currency)}`,
            `${t("installation")}: ${
              withInstallation
                ? `${t("invoiceInstallationYes")} (${INSTALLATION_FEE_PERCENT}%) — ${formatPrice(
                    installationFee,
                    locale,
                    currency,
                  )}`
                : t("invoiceInstallationNo")
            }`,
            `${t("total")}: ${formatPrice(total, locale, currency)}`,
            "",
            `— ${t("invoiceCustomer")} —`,
            `${t("name")}: ${name.trim()}`,
            `${t("phone")}: ${phone.trim()}`,
            `${t("address")}: ${address.trim() || "—"}`,
            `${t("notes")}: ${notes.trim() || "—"}`,
          ];

    window.open(
      whatsappHref(summaryLines.join("\n"), settings.whatsappNumber),
      "_blank",
      "noopener,noreferrer",
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mt-8 flex min-h-[45vh] flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white/60 p-8 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-brand-700">
          <ShoppingBag className="size-9" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold text-brand-deep">
          {t("empty")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("emptyDescription")}
        </p>
        <Button asChild className="mt-6">
          <Link href="/shop">{t("emptyCta")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]"
    >
      <div className="space-y-4">
        <ul className="space-y-3">
          {lines.map((line) => {
            const name = pickLocalized(line.name, locale);
            return (
              <li
                key={line.key}
                className="flex gap-3 rounded-3xl border border-border/70 bg-white p-3 shadow-soft sm:p-4"
              >
                <Link
                  href={`/product/${line.slug}`}
                  className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-muted"
                >
                  <Image
                    src={line.image}
                    alt={name}
                    fill
                    sizes="96px"
                    className="object-contain p-2"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/product/${line.slug}`}
                        className="line-clamp-2 text-sm font-semibold leading-snug hover:text-brand-700"
                      >
                        {name}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {pickLocalized(line.brandName, locale)}
                      </p>
                      {line.color && (
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span
                            className="inline-block size-3 rounded-full border border-black/10"
                            style={{ backgroundColor: line.color.hex }}
                          />
                          {pickLocalized(line.color.name, locale)}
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

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-full border border-border bg-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(line.key, line.quantity - 1)}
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
                        onClick={() => updateQuantity(line.key, line.quantity + 1)}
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

        <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-soft">
          <h2 className="font-display text-xl font-semibold text-brand-deep">
            {t("customerTitle")}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label={t("name")}>
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t("namePlaceholder")}
                autoComplete="name"
              />
            </Field>
            <Field label={t("phone")}>
              <Input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder={t("phonePlaceholder")}
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
              />
            </Field>
          </div>
          <div className="mt-3 grid gap-3">
            <Field label={t("address")}>
              <Input
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder={t("addressPlaceholder")}
                autoComplete="street-address"
              />
            </Field>
            <Field label={t("notes")}>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={t("notesPlaceholder")}
                rows={3}
                className="w-full rounded-xl border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </Field>
          </div>
        </div>
      </div>

      <aside className="lg:sticky lg:top-28">
        <div className="rounded-3xl border border-border/70 bg-white p-5 shadow-soft">
          <h2 className="font-display text-xl font-semibold text-brand-deep">
            {t("checkoutTitle")}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("items", { count })}
          </p>

          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={() => setWithInstallation(true)}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl border p-3 text-start transition-colors",
                withInstallation
                  ? "border-brand-500 bg-brand-50/70"
                  : "border-border/70 bg-white hover:border-brand-200",
              )}
            >
              <Wrench className="size-4 shrink-0 text-brand-700" />
              <span className="flex-1 text-sm font-medium">
                {t("withInstallation")}
              </span>
              <span className="text-xs font-semibold text-brand-700">
                +{INSTALLATION_FEE_PERCENT}%
              </span>
            </button>
            <button
              type="button"
              onClick={() => setWithInstallation(false)}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl border p-3 text-start transition-colors",
                !withInstallation
                  ? "border-brand-500 bg-brand-50/70"
                  : "border-border/70 bg-white hover:border-brand-200",
              )}
            >
              <span className="grid size-4 shrink-0 place-items-center rounded-full border border-border">
                {!withInstallation && <span className="size-2 rounded-full bg-brand-600" />}
              </span>
              <span className="flex-1 text-sm font-medium">
                {t("withoutInstallation")}
              </span>
            </button>
          </div>

          <dl className="mt-5 space-y-2 border-t border-border/60 pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">{t("productsTotal")}</dt>
              <dd className="font-medium">
                {formatPrice(subtotal, locale, currency)}
              </dd>
            </div>
            {savings > 0 && (
              <div className="flex items-center justify-between text-brand-700">
                <dt>{locale === "ar" ? "وفّرت" : "You save"}</dt>
                <dd className="font-medium">
                  {formatPrice(savings, locale, currency)}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">
                {t("installationFee", { percent: INSTALLATION_FEE_PERCENT })}
              </dt>
              <dd className="font-medium">
                {withInstallation
                  ? formatPrice(installationFee, locale, currency)
                  : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-border/60 pt-2">
              <dt className="font-semibold text-brand-deep">{t("total")}</dt>
              <dd className="font-display text-xl font-semibold text-brand-deep">
                {formatPrice(total, locale, currency)}
              </dd>
            </div>
          </dl>

          {error && (
            <p className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" className="mt-4 w-full">
            {t("sendOrder")}
          </Button>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            {t("orderNote")}
          </p>

          <Button asChild variant="ghost" size="sm" className="mt-2 w-full">
            <Link href="/shop">{t("continueShopping")}</Link>
          </Button>
        </div>
      </aside>
    </form>
  );
}
