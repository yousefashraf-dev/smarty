import Image from "next/image";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickLocalized, type AppLocale } from "@/lib/format";
import type { CatalogData } from "@/lib/catalog/data";
import {
  toProductCardData,
  toProductDetailData,
} from "@/lib/catalog/view";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/product/product-card";

const FEATURED_BRAND_SLUGS = ["alexa", "yasmin"] as const;

interface FeaturedCollectionProps {
  catalog: CatalogData;
  locale: AppLocale;
}

export async function FeaturedCollection({
  catalog,
  locale,
}: FeaturedCollectionProps) {
  const t = await getTranslations("home");
  const tBrands = await getTranslations("brands");

  const featuredBrands = FEATURED_BRAND_SLUGS.map((slug) =>
    catalog.brands.find((brand) => brand.slug === slug),
  ).filter((brand): brand is NonNullable<typeof brand> => Boolean(brand));

  if (featuredBrands.length === 0) return null;

  const brandIds = new Set(featuredBrands.map((brand) => brand.id));
  const brandById = new Map(catalog.brands.map((brand) => [brand.id, brand]));
  const categoryById = new Map(
    catalog.categories.map((category) => [category.id, category]),
  );
  const brandProducts = catalog.products.filter((product) =>
    brandIds.has(product.brandId),
  );
  const visibleProducts = brandProducts.slice(0, 8);

  const brandStyles = [
    {
      card: "from-sky-50 via-white to-blue-50/60 border-sky-100",
      badge: "bg-sky-100 text-sky-700",
      icon: "bg-sky-500/10 text-sky-600",
    },
    {
      card: "from-violet-50 via-white to-fuchsia-50/60 border-violet-100",
      badge: "bg-violet-100 text-violet-700",
      icon: "bg-violet-500/10 text-violet-600",
    },
  ];

  return (
    <Container>
      <section className="mt-16 sm:mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-brand-600">
              <Sparkles className="size-3.5" />
              {t("collection.eyebrow")}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
              {t("collection.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t("collection.description")}
            </p>
          </div>
          <Link
            href="/brands"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 transition-colors hover:text-brand-deep"
          >
            {t("collection.viewAll")}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {featuredBrands.map((brand, index) => {
            const style = brandStyles[index % brandStyles.length]!;
            const count = catalog.products.filter(
              (product) => product.brandId === brand.id,
            ).length;
            return (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className={`group relative flex flex-col gap-4 overflow-hidden rounded-3xl border bg-gradient-to-br p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:flex-row sm:items-center sm:p-6 ${style.card}`}
              >
                <span className="relative grid h-24 w-full shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/80 bg-white shadow-sm sm:h-24 sm:w-32">
                  {brand.logo ? (
                    <Image
                      src={brand.logo.url}
                      alt={pickLocalized(brand.name, locale)}
                      fill
                      sizes="128px"
                      className="object-contain p-2"
                    />
                  ) : (
                    <span className="font-display text-3xl font-semibold text-brand-deep">
                      {pickLocalized(brand.name, locale).slice(0, 1)}
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${style.badge}`}
                  >
                    {t("collection.badge")}
                  </span>
                  <span className="mt-2 block font-display text-xl font-semibold text-brand-deep">
                    {pickLocalized(brand.name, locale)}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                    {pickLocalized(brand.description, locale)}
                  </span>
                  <span className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    <span className="text-muted-foreground">
                      {tBrands("count", { count })}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-700">
                      {t("collection.viewBrand")}
                      <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        {visibleProducts.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={toProductCardData(
                  product,
                  brandById.get(product.brandId),
                )}
                detail={toProductDetailData(
                  product,
                  brandById.get(product.brandId),
                  categoryById.get(product.categoryId),
                )}
              />
            ))}
          </div>
        )}
      </section>
    </Container>
  );
}
