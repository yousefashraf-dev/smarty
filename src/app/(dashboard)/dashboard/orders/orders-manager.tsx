"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CreditCard,
  Loader2,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDateTime, formatPrice, pickLocalized } from "@/lib/format";
import { GOVERNORATES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/models";

type FilterKey = "all" | OrderStatus;

const STATUS_META: Record<
  OrderStatus,
  { label: string; badge: string; dot: string }
> = {
  new: {
    label: "جديدة",
    badge: "border-sky-200 bg-sky-50 text-sky-700",
    dot: "bg-sky-500",
  },
  contacted: {
    label: "تم التواصل",
    badge: "border-indigo-200 bg-indigo-50 text-indigo-700",
    dot: "bg-indigo-500",
  },
  confirmed: {
    label: "تم التأكيد",
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  paid: {
    label: "مدفوع",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  shipped: {
    label: "تم الشحن",
    badge: "border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },
  delivered: {
    label: "تم التوصيل",
    badge: "border-teal-200 bg-teal-50 text-teal-700",
    dot: "bg-teal-500",
  },
  cancelled: {
    label: "ملغي",
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
};

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "الكل" },
  { key: "new", label: "جديدة" },
  { key: "confirmed", label: "تم التأكيد" },
  { key: "paid", label: "مدفوع" },
  { key: "shipped", label: "تم الشحن" },
  { key: "delivered", label: "تم التوصيل" },
  { key: "cancelled", label: "ملغي" },
];

function governorateName(code: string): string {
  const item = GOVERNORATES.find((governorate) => governorate.code === code);
  return item ? item.name.ar || item.name.en : code;
}

function formatOrderPrice(value: number, currency: string): string {
  const symbol = currency === "EGP" ? "ج.م" : currency;
  return formatPrice(value, "ar", symbol);
}

function whatsappCustomerHref(order: Order): string {
  const digits = (order.customer.phoneNormalized || order.customer.phone).replace(
    /\D/g,
    "",
  );
  const international = digits.startsWith("0")
    ? `20${digits.slice(1)}`
    : digits.startsWith("20")
      ? digits
      : `20${digits}`;
  const message =
    order.locale === "en"
      ? `Hello ${order.customer.fullName}, regarding your Smarty order ${order.orderNumber}`
      : `مرحباً ${order.customer.fullName}، بخصوص طلبك ${order.orderNumber} من سمارتي`;
  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}

export function OrdersManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");

  async function load(silent = false) {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/orders", { cache: "no-store" });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        items?: Order[];
      };
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "تعذر تحميل الطلبات.");
      }
      setOrders(data.items ?? []);
      window.dispatchEvent(new Event("smarty:orders-updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تحميل الطلبات.");
    } finally {
      if (!silent) setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    const interval = window.setInterval(() => void load(true), 20000);
    const onFocus = () => void load(true);
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const counts = useMemo(() => {
    const base: Record<FilterKey, number> = {
      all: orders.length,
      new: 0,
      contacted: 0,
      confirmed: 0,
      paid: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const order of orders) {
      base[order.status] = (base[order.status] ?? 0) + 1;
    }
    return base;
  }, [orders]);

  const visibleOrders = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const normalizedNeedle = needle.replace(/[\u0660-\u0669]/g, (digit) =>
      String.fromCharCode(digit.charCodeAt(0) - 0x0660 + 48),
    );
    return orders.filter((order) => {
      if (filter !== "all" && order.status !== filter) return false;
      if (!needle) return true;
      const haystack = [
        order.orderNumber,
        order.customer.fullName,
        order.customer.phone,
        order.customer.phoneNormalized,
        order.customer.city,
        order.customer.address,
        governorateName(order.customer.governorate),
      ]
        .join(" ")
        .toLowerCase();
      return (
        haystack.includes(needle) || haystack.includes(normalizedNeedle)
      );
    });
  }, [orders, filter, query]);

  async function changeStatus(order: Order, status: OrderStatus) {
    setBusyId(order.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        order?: Order;
      };
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "تعذر تحديث حالة الطلب.");
      }
      if (data.order) {
        const updated = data.order;
        setOrders((current) =>
          current.map((item) => (item.id === updated.id ? updated : item)),
        );
        window.dispatchEvent(new Event("smarty:orders-updated"));
      } else {
        await load();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تحديث حالة الطلب.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeOrder(order: Order) {
    if (
      !window.confirm(
        `متأكد إنك عايز تحذف طلب ${order.orderNumber} الخاص بـ ${order.customer.fullName}؟ الحذف نهائي.`,
      )
    ) {
      return;
    }
    setBusyId(order.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: "DELETE",
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "تعذر حذف الطلب.");
      }
      setOrders((current) => current.filter((item) => item.id !== order.id));
      window.dispatchEvent(new Event("smarty:orders-updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حذف الطلب.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mt-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "إجمالي الطلبات", value: counts.all, tone: "text-brand-deep" },
          { label: "طلبات جديدة", value: counts.new, tone: "text-sky-700" },
          { label: "بانتظار الدفع", value: counts.confirmed, tone: "text-amber-700" },
          { label: "تم الشحن", value: counts.shipped, tone: "text-blue-700" },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-border/70 bg-white p-4 shadow-soft"
          >
            <p className="text-xs text-muted-foreground">{card.label}</p>
            <p className={cn("mt-1 font-display text-2xl font-semibold", card.tone)}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-border/70 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث بالاسم، الموبايل، رقم الطلب..."
            className="ps-9"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void load()}
          disabled={loading}
          className="gap-2"
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} />
          تحديث
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              filter === item.key
                ? "border-brand-500 bg-brand-500 text-white"
                : "border-border/70 bg-white text-muted-foreground hover:border-brand-300 hover:text-brand-deep",
            )}
          >
            {item.label}
            <span className="ms-1.5 tabular-nums opacity-80">
              ({counts[item.key]})
            </span>
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-8 grid place-items-center rounded-2xl border border-border/70 bg-white py-16 text-muted-foreground">
          <Loader2 className="size-6 animate-spin" />
        </div>
      ) : visibleOrders.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white/70 px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-700">
            <ShoppingBag className="size-6" />
          </span>
          <h2 className="mt-4 font-semibold text-brand-deep">
            {orders.length === 0 ? "لسه مفيش طلبات" : "مفيش طلبات مطابقة"}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {orders.length === 0
              ? "أول ما عميل يعمل طلب من صفحة السلة هيظهر هنا تلقائيًا مع بياناته وتفاصيل الطلب."
              : "جرّب تغيّر الفلتر أو كلمة البحث."}
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {visibleOrders.map((order) => {
            const statusMeta = STATUS_META[order.status] ?? STATUS_META.new;
            const busy = busyId === order.id;
            const canConfirm =
              order.status === "new" || order.status === "contacted";
            const canCancel =
              order.status === "new" ||
              order.status === "contacted" ||
              order.status === "confirmed";

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-soft"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 bg-surface/60 px-4 py-3 sm:px-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2
                        className="font-semibold text-brand-deep"
                        dir="ltr"
                      >
                        {order.orderNumber}
                      </h2>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                          statusMeta.badge,
                        )}
                      >
                        <span
                          className={cn("size-1.5 rounded-full", statusMeta.dot)}
                        />
                        {statusMeta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDateTime(order.createdAt, "ar")}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="font-display text-xl font-semibold text-brand-deep">
                      {formatOrderPrice(order.grandTotal, order.currency)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {order.items.reduce(
                        (total, item) => total + item.quantity,
                        0,
                      )}{" "}
                      قطعة
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        بيانات العميل
                      </h3>
                      <div className="mt-2 space-y-1.5 text-sm">
                        <p className="font-semibold text-brand-deep">
                          {order.customer.fullName}
                        </p>
                        <p className="flex flex-wrap items-center gap-2 text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5" dir="ltr">
                            <Phone className="size-3.5" />
                            {order.customer.phone}
                          </span>
                          <a
                            href={whatsappCustomerHref(order)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100"
                          >
                            <MessageCircle className="size-3" />
                            واتساب العميل
                          </a>
                        </p>
                        <p className="flex items-start gap-1.5 text-muted-foreground">
                          <MapPin className="mt-0.5 size-3.5 shrink-0" />
                          <span>
                            {governorateName(order.customer.governorate)} —{" "}
                            {order.customer.city} — {order.customer.address}
                          </span>
                        </p>
                        {order.customer.landmark && (
                          <p className="text-xs text-muted-foreground">
                            علامة مميزة: {order.customer.landmark}
                          </p>
                        )}
                        {order.customer.notes && (
                          <p className="rounded-xl bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                            ملاحظات العميل: {order.customer.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        المنتجات
                      </h3>
                      <ul className="mt-2 space-y-2">
                        {order.items.map((item, index) => (
                          <li
                            key={`${item.productId}-${item.variantId ?? "base"}-${index}`}
                            className="rounded-xl border border-border/60 bg-surface/40 p-2.5 text-sm"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="font-medium text-brand-deep">
                                  {pickLocalized(item.name, "ar")}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  الكمية: {item.quantity}
                                  {item.color
                                    ? ` · ${pickLocalized(item.color.name, "ar")}`
                                    : ""}
                                </p>
                                {(item.options ?? []).length > 0 && (
                                  <p className="mt-0.5 text-xs text-muted-foreground">
                                    {(item.options ?? [])
                                      .map((option) =>
                                        pickLocalized(option.valueLabel, "ar"),
                                      )
                                      .join(" · ")}
                                  </p>
                                )}
                                {item.sku && (
                                  <p
                                    className="mt-0.5 text-[11px] text-muted-foreground"
                                    dir="ltr"
                                  >
                                    SKU: {item.sku}
                                  </p>
                                )}
                              </div>
                              <div className="shrink-0 text-end">
                                <p className="font-semibold text-brand-deep">
                                  {formatOrderPrice(
                                    item.lineTotal,
                                    order.currency,
                                  )}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {item.quantity} ×{" "}
                                  {formatOrderPrice(
                                    item.unitPrice,
                                    order.currency,
                                  )}
                                </p>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-2xl border border-border/60 bg-surface/40 p-3.5 text-sm">
                      <dl className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <dt className="text-muted-foreground">
                            إجمالي المنتجات
                          </dt>
                          <dd>{formatOrderPrice(order.subtotal, order.currency)}</dd>
                        </div>
                        {order.discountTotal > 0 && (
                          <div className="flex items-center justify-between text-brand-700">
                            <dt>الخصم</dt>
                            <dd>
                              − {formatOrderPrice(order.discountTotal, order.currency)}
                            </dd>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <dt className="text-muted-foreground">
                            التركيب
                            {order.withInstallation ? " (مع التركيب)" : " (بدون)"}
                          </dt>
                          <dd>
                            {order.installationFee > 0
                              ? formatOrderPrice(
                                  order.installationFee,
                                  order.currency,
                                )
                              : "—"}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between border-t border-border/60 pt-2 font-semibold text-brand-deep">
                          <dt>الإجمالي</dt>
                          <dd>
                            {formatOrderPrice(order.grandTotal, order.currency)}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {order.statusHistory && order.statusHistory.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          سجل الحالة
                        </h3>
                        <ul className="mt-2 space-y-1.5">
                          {order.statusHistory.map((entry, index) => (
                            <li
                              key={`${entry.status}-${entry.at.seconds}-${index}`}
                              className="flex items-center justify-between gap-2 text-xs text-muted-foreground"
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <span
                                  className={cn(
                                    "size-1.5 rounded-full",
                                    (STATUS_META[entry.status] ?? STATUS_META.new)
                                      .dot,
                                  )}
                                />
                                {(STATUS_META[entry.status] ?? STATUS_META.new)
                                  .label}
                              </span>
                              <span>{formatDateTime(entry.at, "ar")}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
                      {canConfirm && (
                        <Button
                          type="button"
                          size="sm"
                          className="gap-1.5 bg-amber-600 hover:bg-amber-700"
                          disabled={busy}
                          onClick={() => void changeStatus(order, "confirmed")}
                        >
                          {busy ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Check className="size-3.5" />
                          )}
                          تأكيد الطلب
                        </Button>
                      )}
                      {order.status === "confirmed" && (
                        <Button
                          type="button"
                          size="sm"
                          className="gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                          disabled={busy}
                          onClick={() => void changeStatus(order, "paid")}
                        >
                          {busy ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <CreditCard className="size-3.5" />
                          )}
                          تم الدفع
                        </Button>
                      )}
                      {order.status === "paid" && (
                        <Button
                          type="button"
                          size="sm"
                          className="gap-1.5 bg-blue-600 hover:bg-blue-700"
                          disabled={busy}
                          onClick={() => void changeStatus(order, "shipped")}
                        >
                          {busy ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Truck className="size-3.5" />
                          )}
                          تم الشحن
                        </Button>
                      )}
                      {order.status === "shipped" && (
                        <Button
                          type="button"
                          size="sm"
                          className="gap-1.5 bg-teal-600 hover:bg-teal-700"
                          disabled={busy}
                          onClick={() => void changeStatus(order, "delivered")}
                        >
                          {busy ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <PackageCheck className="size-3.5" />
                          )}
                          تم التوصيل
                        </Button>
                      )}
                      {(order.status === "new" ||
                        order.status === "contacted") && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => void changeStatus(order, "contacted")}
                        >
                          تم التواصل
                        </Button>
                      )}
                      {canCancel && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-rose-700"
                          disabled={busy}
                          onClick={() => void changeStatus(order, "cancelled")}
                        >
                          <XCircle className="size-3.5" />
                          إلغاء
                        </Button>
                      )}
                      {order.status === "cancelled" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="gap-1.5"
                          disabled={busy}
                          onClick={() => void changeStatus(order, "new")}
                        >
                          <RotateCcw className="size-3.5" />
                          إعادة فتح
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="ms-auto gap-1.5 border-rose-200 text-rose-700 hover:bg-rose-50"
                        disabled={busy}
                        onClick={() => void removeOrder(order)}
                      >
                        <Trash2 className="size-3.5" />
                        حذف الطلب
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
