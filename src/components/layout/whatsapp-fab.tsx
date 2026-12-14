"use client";

import { MessageCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { whatsappHref } from "@/lib/whatsapp";

export function WhatsAppFab() {
  const t = useTranslations("common");
  const locale = useLocale();
  const settings = useSiteSettings();

  const message =
    locale === "ar"
      ? "مرحباً سمارتي، عايز استشارة عن أجهزة المنزل الذكي."
      : "Hello Smarty, I'd like advice about smart-home devices.";

  const href = whatsappHref(message, settings.whatsappNumber);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsapp")}
      className="group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] end-4 z-40 inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition-transform duration-300 ease-luxury hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:end-6"
    >
      <span className="absolute inset-0 rounded-full bg-[#25D366]/40 motion-safe:animate-ping" />
      <MessageCircle className="relative size-6" />
    </a>
  );
}
