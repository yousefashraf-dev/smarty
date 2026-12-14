import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Clock } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/layout/container";
import { ContactForm } from "@/components/contact/contact-form";
import { getSiteSettings } from "@/lib/settings/store";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { whatsappHref } from "@/lib/whatsapp";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contactPage" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/contact`,
      languages: {
        ar: "/ar/contact",
        en: "/en/contact",
        "x-default": "/en/contact",
      },
    },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contactPage");
  const tNav = await getTranslations("nav");
  const settings = await getSiteSettings();
  const appLocale = isAppLocale(locale) ? locale : "ar";

  const channels = [
    {
      label: t("whatsapp"),
      value: settings.whatsappNumber,
      href: whatsappHref(
        appLocale === "ar" ? "مرحباً سمارتي" : "Hello Smarty",
        settings.whatsappNumber,
      ),
      Icon: MessageCircle,
    },
    {
      label: t("phone"),
      value: settings.phone,
      href: `tel:${settings.phone.replace(/\s+/g, "")}`,
      Icon: MessageCircle,
    },
    {
      label: t("email"),
      value: settings.email,
      href: `mailto:${settings.email}`,
      Icon: Mail,
    },
    {
      label: t("address"),
      value: pickLocalized(settings.address, appLocale),
      href: null,
      Icon: MapPin,
    },
    {
      label: t("hours"),
      value: pickLocalized(settings.hours, appLocale),
      href: null,
      Icon: Clock,
    },
  ];

  return (
    <Container className="py-10 sm:py-14">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href="/" className="hover:text-brand-700">
          {tNav("home")}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-brand-deep">{tNav("contact")}</span>
      </nav>

      <header className="mt-6 max-w-3xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/60 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-brand-700 backdrop-blur-sm">
          <span className="size-1.5 rounded-full bg-brand-500" />
          {t("eyebrow")}
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-brand-deep sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-ink sm:text-base">
          {t("description")}
        </p>
      </header>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[380px_minmax(0,1fr)]">
        <aside className="space-y-3">
          {channels.map(({ label, value, href, Icon }) => {
            const inner = (
              <>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-muted-foreground">
                    {label}
                  </span>
                  <span className="block truncate text-sm font-medium text-brand-deep">
                    {value}
                  </span>
                </span>
              </>
            );

            return href ? (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="flex items-center gap-3 rounded-2xl border border-border/70 bg-white/70 p-4 shadow-soft transition-colors hover:border-brand-200"
              >
                {inner}
              </a>
            ) : (
              <div
                key={label}
                className="flex items-center gap-3 rounded-2xl border border-border/70 bg-white/70 p-4 shadow-soft"
              >
                {inner}
              </div>
            );
          })}
        </aside>

        <ContactForm />
      </div>
    </Container>
  );
}
