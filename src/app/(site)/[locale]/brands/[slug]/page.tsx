import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PackageOpen } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog/data";
import { isAppLocale, pickLocalized } from "@/lib/format";
import {
  toProductCardData,
  toProductDetailData,
} from "@/lib/catalog/view";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/product/product-card";

export const dynamic = "force-dynamic";

type BrandPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: BrandPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const catalog = await getCatalog();
  const brand = catalog.brands.find((item) => item.slug === slug);
  if (!brand) return {};

  const appLocale = isAppLocale(locale) ? locale : "en";
  const name = pickLocalized(brand.name, appLocale);
  return {
    title: name,
    description: pickLocalized(brand.description, appLocale),
    alternates: {
      canonical: `/${locale}/brands/${brand.slug}`,
      languages: {
        ar: `/ar/brands/${brand.slug}`,
        en: `/en/brands/${brand.slug}`,
        "x-default": `/en/brands/${brand.slug}`,
      },
    },
  };
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("brands");
  const tNav = await getTranslations("nav");
  const catalog = await getCatalog();
  const appLocale = isAppLocale(locale) ? locale : "en";
  const brand = catalog.brands.find((item) => item.slug === slug);
  if (!brand) notFound();

  const brandName = pickLocalized(brand.name, appLocale);
  const products = catalog.products.filter(
    (product) => product.brandId === brand.id,
  );
  const brandById = new Map(catalog.brands.map((item) => [item.id, item]));
  const categoryById = new Map(
    catalog.categories.map((item) => [item.id, item]),
  );
  const items = products.map((product) => ({
    card: toProductCardData(product, brandById.get(product.brandId)),
    detail: toProductDetailData(
      product,
      brandById.get(product.brandId),
      categoryById.get(product.categoryId),
    ),
  }));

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
        <Link href="/brands" className="hover:text-brand-700">
          {tNav("brands")}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-brand-deep">{brandName}</span>
      </nav>

      <header className="mt-6 flex flex-col gap-5 rounded-3xl border border-border/70 bg-white/70 p-5 shadow-soft sm:flex-row sm:items-center sm:p-7">
        <div className="relative grid h-32 w-full shrink-0 place-items-center overflow-hidden rounded-2xl border border-border/60 bg-white sm:w-52">
          {brand.logo ? (
            <Image
              src={brand.logo.url}
              alt={brandName}
              fill
              sizes="208px"
              className="object-contain p-3"
            />
          ) : (
            <span className="font-display text-4xl font-semibold text-brand-deep">
              {brandName.slice(0, 1)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/60 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-brand-700">
            <span className="size-1.5 rounded-full bg-brand-500" />
            {t("eyebrow")}
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-brand-deep sm:text-5xl">
            {brandName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-ink sm:text-base">
            {pickLocalized(brand.description, appLocale)}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            {t("count", { count: products.length })}
          </p>
        </div>
      </header>

      {items.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {items.map(({ card, detail }) => (
            <ProductCard key={card.id} product={card} detail={detail} />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex min-h-[38vh] flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white/50 p-8 text-center sm:p-12">
          <span className="grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <PackageOpen className="size-7" />
          </span>
          <h2 className="mt-5 font-display text-2xl font-semibold text-brand-deep">
            {t("brandEmptyTitle", { brand: brandName })}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t("brandEmptyDescription")}
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft transition-colors hover:bg-brand-600"
          >
            {t("allProducts")}
          </Link>
        </div>
      )}
    </Container>
  );
}
