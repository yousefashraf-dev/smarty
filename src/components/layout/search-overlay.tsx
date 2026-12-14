"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface SearchOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const POPULAR_SEARCHES = {
  ar: ["مفتاح", "حساس", "إضاءة", "قفل", "ستائر"],
  en: ["switch", "sensor", "lighting", "lock", "curtains"],
} as const;

export function SearchOverlay({ open, onOpenChange }: SearchOverlayProps) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const popular =
    locale === "en" ? POPULAR_SEARCHES.en : POPULAR_SEARCHES.ar;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    onOpenChange(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        fullScreen
        className="border-0 bg-background/95 backdrop-blur-2xl"
      >
        <DialogTitle className="sr-only">{t("common.search")}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("common.searchPlaceholder")}
        </DialogDescription>

        <div className="flex h-full flex-col">
          <div className="border-b border-brand-900/10">
            <div className="container flex h-16 items-center justify-between">
              <Logo showArabic />
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label={t("common.close")}
              >
                <X className="size-5" />
              </button>
            </div>
          </div>

          <div className="container flex flex-1 flex-col justify-center py-10">
            <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl">
              <label
                htmlFor="site-search"
                className="mb-3 block text-sm font-medium text-muted-foreground"
              >
                {t("common.searchPlaceholder")}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="site-search"
                    autoFocus
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={t("common.searchPlaceholder")}
                    className="h-14 rounded-2xl border-white/70 bg-white/80 ps-12 text-base backdrop-blur-sm"
                    autoComplete="off"
                  />
                </div>
                <Button type="submit" size="lg" className="h-14">
                  {t("common.search")}
                </Button>
              </div>
              <div className="mt-6">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  {locale === "ar" ? "الأكثر بحثاً" : "Popular searches"}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {popular.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        onOpenChange(false);
                        router.push(`/shop?q=${encodeURIComponent(term)}`);
                      }}
                      className="rounded-full border border-brand-200/70 bg-white/70 px-3 py-1.5 text-sm text-brand-deep transition-colors hover:border-brand-300 hover:bg-brand-50"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
