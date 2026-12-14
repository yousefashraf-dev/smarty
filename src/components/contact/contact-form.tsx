"use client";

import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { whatsappHref } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const EGYPT_MOBILE = /^01[0125]\d{8}$/;

export function ContactForm() {
  const t = useTranslations("contactPage");
  const locale = useLocale();
  const settings = useSiteSettings();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError(t("validationName"));
      return;
    }
    if (!EGYPT_MOBILE.test(phone.trim())) {
      setError(t("validationPhone"));
      return;
    }
    if (!message.trim()) {
      setError(t("validationMessage"));
      return;
    }

    const lines =
      locale === "ar"
        ? [
            "رسالة من موقع سمارتي",
            `الاسم: ${name.trim()}`,
            `الموبايل: ${phone.trim()}`,
            `الرسالة: ${message.trim()}`,
          ]
        : [
            "Message from the Smarty website",
            `Name: ${name.trim()}`,
            `Mobile: ${phone.trim()}`,
            `Message: ${message.trim()}`,
          ];

    window.open(
      whatsappHref(lines.join("\n"), settings.whatsappNumber),
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-border/70 bg-white p-5 shadow-soft sm:p-7"
    >
      <h2 className="font-display text-2xl font-semibold text-brand-deep">
        {t("formTitle")}
      </h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {t("formDescription")}
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5">
          <span className="block text-xs font-medium text-muted-foreground">
            {t("name")}
          </span>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t("namePlaceholder")}
            autoComplete="name"
          />
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-medium text-muted-foreground">
            {t("phoneLabel")}
          </span>
          <Input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder={t("phonePlaceholder")}
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
          />
        </label>
      </div>

      <label className="mt-3 block space-y-1.5">
        <span className="block text-xs font-medium text-muted-foreground">
          {t("message")}
        </span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t("messagePlaceholder")}
          rows={4}
          className="w-full rounded-xl border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      {error && (
        <p className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button type="submit" size="lg" className="flex-1 gap-2">
          <Send className="size-4" />
          {t("submit")}
        </Button>
        <Button asChild size="lg" variant="outline" className="gap-2">
          <a
            href={whatsappHref(
              locale === "ar" ? "مرحباً سمارتي" : "Hello Smarty",
              settings.whatsappNumber,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="size-4" />
            {t("whatsapp")}
          </a>
        </Button>
      </div>
    </form>
  );
}
