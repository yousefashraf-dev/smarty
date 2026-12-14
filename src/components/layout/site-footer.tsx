import NextLink from "next/link";
import {
  Camera,
  Clock,
  Globe2,
  Mail,
  MapPin,
  Music2,
  Phone,
  Play,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { FOOTER_HELP_LINKS, SITE_NAV } from "@/lib/constants";
import { getSiteSettings } from "@/lib/settings/store";
import { telHref } from "@/lib/whatsapp";
import { pickLocalized, type AppLocale } from "@/lib/format";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/layout/container";

export async function SiteFooter() {
  const t = await getTranslations();
  const locale = (await getLocale()) as AppLocale;
  const settings = await getSiteSettings();

  const socials = [
    { href: settings.social.facebook, label: "Facebook", Icon: Globe2 },
    { href: settings.social.instagram, label: "Instagram", Icon: Camera },
    { href: settings.social.tiktok, label: "TikTok", Icon: Music2 },
    { href: settings.social.youtube, label: "YouTube", Icon: Play },
  ].filter((item) => item.href.trim().length > 0);

  return (
    <footer className="relative z-10 mt-24 border-t border-brand-900/10 bg-white/55 backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/40 to-transparent" />
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <Logo showArabic />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t("footer.description")}
            </p>
            {socials.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {t("footer.followUs")}
                </p>
                <div className="flex items-center gap-2">
                  {socials.map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid size-10 place-items-center rounded-full border border-border bg-white text-muted-foreground transition-colors hover:border-brand-300 hover:text-brand-700"
                    >
                      <Icon className="size-4" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-4 font-display text-base font-semibold text-brand-deep">
              {t("footer.quickLinks")}
            </h2>
            <ul className="space-y-2.5 text-sm">
              {SITE_NAV.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground transition-colors hover:text-brand-700"
                  >
                    {t(`nav.${item.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 font-display text-base font-semibold text-brand-deep">
              {t("footer.help")}
            </h2>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_HELP_LINKS.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground transition-colors hover:text-brand-700"
                  >
                    {t(`footer.${item.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 font-display text-base font-semibold text-brand-deep">
              {t("footer.contact")}
            </h2>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand-600" />
                <a
                  href={telHref(settings.phone)}
                  dir="ltr"
                  className="transition-colors hover:text-brand-700"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-600" />
                <a
                  href={`mailto:${settings.email}`}
                  dir="ltr"
                  className="transition-colors hover:text-brand-700"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-600" />
                <span>{pickLocalized(settings.address, locale)}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand-600" />
                <span>{pickLocalized(settings.hours, locale)}</span>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      <div className="border-t border-brand-900/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-center text-xs text-muted-foreground sm:flex-row sm:text-start">
          <p>
            © {new Date().getFullYear()} {pickLocalized(settings.storeName, locale)}.{" "}
            {t("footer.rights")}
            <NextLink
              href="/dashboard/login"
              aria-label={t("footer.dashboard")}
              className="ms-1.5 inline-flex items-center rounded-full border border-border/70 bg-white/60 px-2 py-0.5 align-middle text-[10px] font-semibold tracking-wide text-muted-foreground transition-colors hover:border-brand-300 hover:text-brand-700"
            >
              {t("footer.dashboard")}
            </NextLink>
          </p>
          <p>{pickLocalized(settings.footerText, locale)}</p>
        </Container>
      </div>
    </footer>
  );
}
