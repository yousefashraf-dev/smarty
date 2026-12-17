import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { clientEnv } from "@/lib/env";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { getCatalog } from "@/lib/catalog/data";
import { selectRelatedProducts } from "@/lib/catalog/filters";
import {
  toProductCardData,
  toProductDetailData,
} from "@/lib/catalog/view";
import { primaryImageFor } from "@/lib/catalog/pricing";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/product/product-card";
import { ProductDetail } from "@/components/product/product-detail";

type ProductPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export const revalidate = 60;

function absoluteImage(url: string): string {
  try {
    return new URL(url, clientEnv.siteUrl).toString();
  } catch {
    return url;
  }
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.products.find((item) => item.slug === slug);

  if (!product) return {};

  const appLocale = isAppLocale(locale) ? locale : "ar";
  const title =
    pickLocalized(product.seo.title, appLocale) ||
    pickLocalized(product.name, appLocale);
  const description =
    pickLocalized(product.seo.description, appLocale) ||
    pickLocalized(product.shortDescription, appLocale);
  const image = primaryImageFor(product);

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/product/${product.slug}`,
      languages: {
        ar: `/ar/product/${product.slug}`,
        en: `/en/product/${product.slug}`,
        "x-default": `/en/product/${product.slug}`,
      },
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/${locale}/product/${product.slug}`,
      images: image ? [{ url: absoluteImage(image.url) }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [absoluteImage(image.url)] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const catalog = await getCatalog();
  const product = catalog.products.find((item) => item.slug === slug);

  if (!product) notFound();

  const appLocale = isAppLocale(locale) ? locale : "ar";
  const brand = catalog.brands.find((item) => item.id === product.brandId);
  const category = catalog.categories.find(
    (item) => item.id === product.categoryId,
  );
  const detail = toProductDetailData(product, brand, category);

  const related = selectRelatedProducts(catalog.products, product, 4);
  const brandById = new Map(catalog.brands.map((item) => [item.id, item]));
  const categoryById = new Map(
    catalog.categories.map((item) => [item.id, item]),
  );

  const t = await getTranslations("product");
  const tNav = await getTranslations("nav");

  const name = pickLocalized(product.name, appLocale);
  const description = pickLocalized(
    product.seo.description,
    appLocale,
  );
  const images = product.images.map((image) => absoluteImage(image.url));
  const productUrl = absoluteImage(`/${locale}/product/${product.slug}`);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: images,
    sku: product.baseSku,
    brand: brand
      ? {
          "@type": "Brand",
          name: pickLocalized(brand.name, appLocale),
        }
      : undefined,
    category: category
      ? pickLocalized(category.name, appLocale)
      : undefined,
    offers: {
      "@type": "AggregateOffer",
      url: productUrl,
      priceCurrency: product.currency,
      lowPrice: detail.price.min,
      highPrice: detail.price.max,
      offerCount: detail.variants.length || 1,
      availability: detail.price.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: tNav("home"),
        item: absoluteImage(`/${locale}`),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: tNav("shop"),
        item: absoluteImage(`/${locale}/shop`),
      },
      {
        "@type": "ListItem",
        position: 3,
        name,
        item: productUrl,
      },
    ],
  };

  return (
    <Container className="py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href="/" className="hover:text-brand-700">
          {tNav("home")}
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/shop" className="hover:text-brand-700">
          {tNav("shop")}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="line-clamp-1 text-brand-deep">{name}</span>
      </nav>

      <div className="mt-6">
        <ProductDetail product={detail} />
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-border/70 pt-10">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
              {t("related")}
            </h2>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"
            >
              <ChevronLeft className="size-4 rtl:-scale-x-100" />
              {t("backToShop")}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={toProductCardData(item, brandById.get(item.brandId))}
                detail={toProductDetailData(
                  item,
                  brandById.get(item.brandId),
                  categoryById.get(item.categoryId),
                )}
              />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
