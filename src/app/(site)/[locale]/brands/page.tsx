import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Building2 } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { getCatalog } from "@/lib/catalog/data";
import { Container } from "@/components/layout/container";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "brands" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/brands`,
      languages: {
        ar: "/ar/brands",
        en: "/en/brands",
        "x-default": "/ar/brands",
      },
    },
  };
}

export default async function BrandsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("brands");
  const tNav = await getTranslations("nav");
  const catalog = await getCatalog();
  const appLocale = isAppLocale(locale) ? locale : "ar";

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
        <span className="text-brand-deep">{tNav("brands")}</span>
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

      {catalog.brands.length > 0 ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.brands.map((brand) => {
            const count = catalog.products.filter(
              (product) => product.brandId === brand.id,
            ).length;

            return (
              <Link
                key={brand.id}
                href={`/shop?brand=${brand.slug}`}
                className="group flex flex-col rounded-3xl border border-border/70 bg-white/65 p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="relative grid h-12 w-24 place-items-center overflow-hidden rounded-2xl bg-surface/40">
                    {brand.logo ? (
                      <Image
                        src={brand.logo.url}
                        alt={pickLocalized(brand.name, appLocale)}
                        fill
                        sizes="96px"
                        className="object-contain p-1"
                      />
                    ) : (
                      <span className="font-display text-2xl font-semibold text-brand-deep">
                        {pickLocalized(brand.name, appLocale).slice(0, 1)}
                      </span>
                    )}
                  </span>
                  <span className="grid size-9 place-items-center rounded-full border border-border/70 text-muted-foreground transition-all group-hover:border-brand-300 group-hover:text-brand-700">
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                  </span>
                </div>

                <h2 className="mt-5 font-display text-xl font-semibold text-brand-deep">
                  {pickLocalized(brand.name, appLocale)}
                </h2>
                <p className="mt-1.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {pickLocalized(brand.description, appLocale)}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                  <span className="text-muted-foreground">
                    {t("count", { count })}
                  </span>
                  <span className="font-medium text-brand-700">
                    {t("shopBrand")}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 flex min-h-[42vh] flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white/50 p-8 text-center sm:p-12">
          <span className="grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <Building2 className="size-7" />
          </span>
          <h2 className="mt-5 font-display text-2xl font-semibold text-brand-deep">
            {t("emptyTitle")}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t("emptyDescription")}
          </p>
        </div>
      )}
    </Container>
  );
}
