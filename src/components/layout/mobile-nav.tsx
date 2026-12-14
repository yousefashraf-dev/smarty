"use client";

import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { SITE_NAV } from "@/lib/constants";
import { pickLocalized, type AppLocale } from "@/lib/format";
import { telHref, whatsappHref } from "@/lib/whatsapp";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileNav({ open, onOpenChange }: MobileNavProps) {
  const t = useTranslations();
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const settings = useSiteSettings();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="start" className="w-[88%] max-w-sm border-e-white/60 bg-white/70 p-0 backdrop-blur-2xl">
        <SheetHeader className="border-b border-brand-900/10 pe-14">
          <SheetTitle className="sr-only">{t("common.menu")}</SheetTitle>
          <SheetDescription className="sr-only">
            {t("common.menu")}
          </SheetDescription>
          <Logo showArabic />
        </SheetHeader>

        <nav className="flex-1 overflow-y-auto px-4 py-4">
          <ul className="space-y-1">
            {SITE_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    className={cn(
                      "flex min-h-12 items-center rounded-xl px-4 text-base font-medium transition-colors",
                      active
                        ? "bg-brand-50 text-brand-deep"
                        : "text-foreground hover:bg-brand-50/60",
                    )}
                  >
                    {t(`nav.${item.key}`)}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 rounded-2xl border border-white/60 bg-white/55 p-4 backdrop-blur-sm">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {t("footer.contact")}
            </p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 text-brand-600" />
                <a
                  href={telHref(settings.phone)}
                  className="hover:text-brand-700"
                  dir="ltr"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 text-brand-600" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-brand-700"
                  dir="ltr"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 text-brand-600" />
                <span>{pickLocalized(settings.address, locale)}</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 text-brand-600" />
                <span>{pickLocalized(settings.hours, locale)}</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">
              {t("common.language")}
            </span>
            <LanguageSwitcher />
          </div>
        </nav>

        <div className="border-t border-brand-900/10 p-4 pb-safe">
          <Button asChild size="lg" className="w-full">
            <a
              href={whatsappHref(t("common.whatsapp"), settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-4" />
              {t("common.whatsapp")}
            </a>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
