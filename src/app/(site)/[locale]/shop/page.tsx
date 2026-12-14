import type { Metadata } from "next";
import { PackageSearch, SearchX } from "lucide-react";
import {
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { isAppLocale } from "@/lib/format";
import { getCatalog } from "@/lib/catalog/data";
import {
  buildShopFacets,
  parseShopFilters,
  selectShopProducts,
} from "@/lib/catalog/filters";
import {
  toProductCardData,
  toProductDetailData,
} from "@/lib/catalog/view";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/product/product-card";
import { ActiveFilters } from "@/components/shop/active-filters";
import { ShopFilters } from "@/components/shop/filters-panel";
import { Pagination } from "@/components/shop/pagination";
import { SortSelect } from "@/components/shop/sort-select";

export const dynamic = "force-dynamic";

type ShopPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/shop`,
      languages: {
        ar: "/ar/shop",
        en: "/en/shop",
        "x-default": "/ar/shop",
      },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: `/${locale}/shop`,
    },
  };
}

export default async function ShopPage({ params, searchParams }: ShopPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const rawParams = await searchParams;
  const filters = parseShopFilters(rawParams);
  const catalog = await getCatalog();
  const appLocale = isAppLocale(locale) ? locale : "ar";

  const t = await getTranslations("shop");
  const tNav = await getTranslations("nav");

  const facets = buildShopFacets(
    catalog.products,
    catalog.categories,
    catalog.brands,
    catalog.tags,
  );
  const selection = selectShopProducts(
    catalog.products,
    filters,
    catalog.categories,
    catalog.brands,
    catalog.tags,
    appLocale,
  );

  const brandById = new Map(catalog.brands.map((brand) => [brand.id, brand]));
  const categoryById = new Map(
    catalog.categories.map((category) => [category.id, category]),
  );
  const items = selection.items.map((product) => ({
    card: toProductCardData(product, brandById.get(product.brandId)),
    detail: toProductDetailData(
      product,
      brandById.get(product.brandId),
      categoryById.get(product.categoryId),
    ),
  }));

  const hasFilters =
    filters.q ||
    filters.categories.length > 0 ||
    filters.brands.length > 0 ||
    filters.tags.length > 0 ||
    filters.colors.length > 0 ||
    filters.min !== null ||
    filters.max !== null ||
    filters.onSale ||
    filters.inStock;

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
        <span className="text-brand-deep">{tNav("shop")}</span>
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

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-10">
        <ShopFilters facets={facets} filters={filters} />

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-brand-deep">
                {t("results", { count: selection.total })}
              </p>
              {selection.pages > 1 && (
                <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-[11px] text-muted-foreground">
                  {t("pageInfo", {
                    page: selection.page,
                    pages: selection.pages,
                  })}
                </span>
              )}
            </div>
            <SortSelect filters={filters} />
          </div>

          {hasFilters && (
            <div className="mt-4">
              <ActiveFilters
                filters={filters}
                facets={facets}
                locale={appLocale}
              />
            </div>
          )}

          {selection.items.length > 0 ? (
            <>
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {items.map(({ card, detail }) => (
                  <ProductCard key={card.id} product={card} detail={detail} />
                ))}
              </div>

              <Pagination
                filters={filters}
                page={selection.page}
                pages={selection.pages}
              />
            </>
          ) : (
            <div className="mt-6 flex min-h-[42vh] flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white/50 p-8 text-center sm:p-12">
              <span className="grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                {catalog.configured ? (
                  <SearchX className="size-7" />
                ) : (
                  <PackageSearch className="size-7" />
                )}
              </span>
              <h2 className="mt-5 font-display text-2xl font-semibold text-brand-deep">
                {catalog.configured ? t("emptyTitle") : t("setupTitle")}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {catalog.configured
                  ? t("emptyDescription")
                  : t("setupDescription")}
              </p>
              {hasFilters && (
                <Link
                  href="/shop"
                  className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft transition-colors hover:bg-brand-600"
                >
                  {t("clearFilters")}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
