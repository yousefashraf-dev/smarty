import {
  Headphones,
  PackageOpen,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { isAppLocale } from "@/lib/format";
import { getCatalog } from "@/lib/catalog/data";
import { CatalogShowcase } from "@/components/home/catalog-showcase";
import { FeaturedCollection } from "@/components/home/featured-collection";
import { Hero } from "@/components/home/hero";
import { HeroBannerSlider } from "@/components/home/hero-banner-slider";
import { HomeExperience } from "@/components/home/home-experience";
import { HomeInstallations } from "@/components/home/home-installations";
import { PromoCarousel } from "@/components/home/promo-carousel";
import { ProtocolsSection } from "@/components/home/protocols-section";
import { Container } from "@/components/layout/container";

export const dynamic = "force-dynamic";

const trustIcons = {
  warranty: ShieldCheck,
  install: Wrench,
  delivery: Truck,
  support: Headphones,
} as const;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("home");
  const tShop = await getTranslations("shop");
  const catalog = await getCatalog();
  const appLocale = isAppLocale(locale) ? locale : "ar";

  const trustItems = [
    {
      key: "warranty" as const,
      title: t("trust.warranty"),
      text: t("trust.warrantyText"),
    },
    {
      key: "install" as const,
      title: t("trust.install"),
      text: t("trust.installText"),
    },
    {
      key: "delivery" as const,
      title: t("trust.delivery"),
      text: t("trust.deliveryText"),
    },
    {
      key: "support" as const,
      title: t("trust.support"),
      text: t("trust.supportText"),
    },
  ];

  const heroBanners = catalog.banners.filter((b) => b.type === "hero" && b.image?.url);
  const promoBanners = catalog.banners.filter((b) => b.type === "promo" && b.image?.url);

  return (
    <>
      {heroBanners.length > 0 ? <HeroBannerSlider banners={heroBanners} /> : <Hero />}

      <Container>
        <section
          aria-label={t("trust.warranty")}
          className="grid gap-3 rounded-3xl border border-border/70 bg-white/60 p-4 shadow-soft sm:grid-cols-2 sm:p-6 lg:grid-cols-4"
        >
          {trustItems.map(({ key, title, text }) => {
            const Icon = trustIcons[key];
            return (
              <div
                key={key}
                className="flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-brand-50/60"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-brand-deep">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {text}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      </Container>

      <FeaturedCollection catalog={catalog} locale={appLocale} />

      <PromoCarousel banners={promoBanners} />

      <Container>
        {catalog.products.length === 0 && (
          <section className="mx-auto mt-16 max-w-2xl rounded-3xl border border-dashed border-brand-300/50 bg-white/55 p-8 text-center backdrop-blur-sm sm:mt-24 sm:p-12">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand-50 text-brand-deep">
              <PackageOpen className="size-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-semibold text-brand-deep">
              {tShop("setupTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {tShop("setupDescription")}
            </p>
          </section>
        )}
      </Container>

      <CatalogShowcase catalog={catalog} locale={appLocale} />

      <HomeExperience />

      <HomeInstallations />

      <ProtocolsSection locale={locale} />
    </>
  );
}
