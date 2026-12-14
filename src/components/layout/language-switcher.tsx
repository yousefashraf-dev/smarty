"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  className?: string;
  compact?: boolean;
}

export function LanguageSwitcher({
  className,
  compact = false,
}: LanguageSwitcherProps) {
  const t = useTranslations("language");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function switchLocale(nextLocale: Locale) {
    if (nextLocale === locale) return;

    const query =
      typeof window === "undefined" ? "" : window.location.search;
    const href = `${pathname}${query}`;

    startTransition(() => {
      router.replace(href, { locale: nextLocale });
    });
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-white/60 p-0.5",
        compact ? "text-[11px]" : "text-xs",
        isPending && "opacity-60",
        className,
      )}
      role="group"
      aria-label={t("switch")}
    >
      {routing.locales.map((item) => {
        const active = item === locale;
        return (
          <button
            key={item}
            type="button"
            onClick={() => switchLocale(item)}
            aria-pressed={active}
            className={cn(
              "rounded-full px-2.5 py-1 font-semibold transition-colors",
              compact ? "min-h-7" : "min-h-8",
              active
                ? "bg-brand-deep text-white shadow-sm"
                : "text-muted-foreground hover:text-brand-deep",
            )}
          >
            {item === "ar" ? "AR" : "EN"}
          </button>
        );
      })}
    </div>
  );
}
