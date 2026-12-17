"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";

export function OrdersBell() {
  const [newCount, setNewCount] = useState(0);
  const [pulse, setPulse] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/orders/summary", {
        cache: "no-store",
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        counts?: { new?: number };
      };
      if (!response.ok || !data.ok) return;
      const next = Number(data.counts?.new ?? 0);
      setNewCount((previous) => {
        if (next > previous) {
          setPulse(true);
          window.setTimeout(() => setPulse(false), 3500);
        }
        return next;
      });
    } catch {
      // Ignore transient polling errors.
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => void refresh(), 20000);
    const onFocus = () => void refresh();
    const onOrdersUpdated = () => void refresh();
    const onVisibility = () => {
      if (!document.hidden) void refresh();
    };
    window.addEventListener("focus", onFocus);
    window.addEventListener("smarty:orders-updated", onOrdersUpdated);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("smarty:orders-updated", onOrdersUpdated);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refresh]);

  return (
    <Link
      href="/dashboard/orders"
      title={newCount > 0 ? `${newCount} طلب جديد` : "الطلبات"}
      aria-label={newCount > 0 ? `${newCount} طلب جديد` : "الطلبات"}
      className={cn(
        "relative grid size-10 place-items-center rounded-full border bg-white transition-colors",
        newCount > 0
          ? "border-rose-200 text-rose-600 hover:border-rose-300"
          : "border-border text-muted-foreground hover:border-brand-300 hover:text-brand-700",
      )}
    >
      <Bell className={cn("size-4", pulse && "animate-bounce")} />
      {newCount > 0 && (
        <span className="absolute -top-1 -end-1 grid min-w-5 place-items-center rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white shadow-sm">
          {newCount > 99 ? "99+" : newCount}
        </span>
      )}
    </Link>
  );
}
