import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/lib/format";
import { pickLocalized } from "@/lib/format";
import type { CatalogData } from "@/lib/catalog/data";
import {
  toProductCardData,
  toProductDetailData,
} from "@/lib/catalog/view";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/product/product-card";

interface CatalogShowcaseProps {
  catalog: CatalogData;
  locale: AppLocale;
}

async function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-brand-600">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <Link
        href={href}
        className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 transition-colors hover:text-brand-deep"
      >
        {linkLabel}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
      </Link>
    </div>
  );
}

export async function CatalogShowcase({
  catalog,
  locale,
}: CatalogShowcaseProps) {
  if (catalog.products.length === 0) return null;

  const t = await getTranslations("home");
  const tBrands = await getTranslations("brands");
  const brandById = new Map(catalog.brands.map((brand) => [brand.id, brand]));
  const categoryById = new Map(
    catalog.categories.map((category) => [category.id, category]),
  );

  const featured = catalog.products.filter((product) => product.featured);
  const newArrivals = catalog.products.filter((product) => product.newArrival);

  const showcaseProducts: typeof catalog.products = [];
  for (const product of [...featured, ...newArrivals, ...catalog.products]) {
    if (!showcaseProducts.some((item) => item.id === product.id)) {
      showcaseProducts.push(product);
    }
    if (showcaseProducts.length >= 8) break;
  }

  const categoryCount = new Map<string, number>();
  for (const product of catalog.products) {
    categoryCount.set(
      product.categoryId,
      (categoryCount.get(product.categoryId) ?? 0) + 1,
    );
  }

  return (
    <>
      {catalog.categories.length > 0 && (
        <Container>
          <section className="mt-16 sm:mt-24">
            <SectionHeading
              eyebrow={t("categories.eyebrow")}
              title={t("categories.title")}
              description={t("categories.description")}
              href="/shop"
              linkLabel={t("categories.viewAll")}
            />

            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {catalog.categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/shop?category=${category.slug}`}
                  className="group relative flex aspect-[4/5] flex-col overflow-hidden rounded-3xl border border-border/60 bg-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
                >
                  <div className="relative flex-1 overflow-hidden bg-surface">
                    {category.image ? (
                      <Image
                        src={category.image.url}
                        alt={pickLocalized(category.image.alt, locale)}
                        fill
                        sizes="(max-width: 640px) 50vw, 20vw"
                        className="object-contain p-4 transition-transform duration-700 ease-luxury group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-brand-500 via-brand-700 to-brand-deep" />
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-border/50 px-4 py-3.5">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold leading-snug text-brand-deep sm:text-base">
                        {pickLocalized(category.name, locale)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {tBrands("count", {
                          count: categoryCount.get(category.id) ?? 0,
                        })}
                      </p>
                    </div>
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                      <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </Container>
      )}

      <Container>
        <section className="mt-16 sm:mt-24">
          <SectionHeading
            eyebrow={t("featured.eyebrow")}
            title={t("featured.title")}
            description={t("featured.description")}
            href="/shop?sort=featured"
            linkLabel={t("featured.viewAll")}
          />
          <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-4">
            {showcaseProducts.map((product) => (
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
        </section>
      </Container>

      {catalog.brands.length > 0 && (
        <Container>
          <section className="mt-16 sm:mt-24">
            <SectionHeading
              eyebrow={t("brands.eyebrow")}
              title={t("brands.title")}
              description={t("brands.description")}
              href="/brands"
              linkLabel={t("brands.viewAll")}
            />

            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {catalog.brands.map((brand) => {
                const count = catalog.products.filter(
                  (product) => product.brandId === brand.id,
                ).length;
                return (
                  <Link
                    key={brand.id}
                    href={`/shop?brand=${brand.slug}`}
                    className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-white/60 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:bg-white/80 hover:shadow-soft"
                  >
                    <span className="relative grid h-10 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface">
                      {brand.logo ? (
                        <Image
                          src={brand.logo.url}
                          alt={pickLocalized(brand.name, locale)}
                          fill
                          sizes="80px"
                          className="object-contain p-1"
                        />
                      ) : (
                        <span className="font-display text-lg font-semibold text-brand-deep">
                          {pickLocalized(brand.name, locale).slice(0, 1)}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-brand-deep">
                        {pickLocalized(brand.name, locale)}
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        {tBrands("count", { count })}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        </Container>
      )}
    </>
  );
}
