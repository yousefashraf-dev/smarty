import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Minus, Plus, Radio, Wrench } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { getCatalog } from "@/lib/catalog/data";
import { toProductCardData, toProductDetailData } from "@/lib/catalog/view";
import { getProtocol, PROTOCOLS } from "@/data/protocols";
import { Container } from "@/components/layout/container";
import { ProductCard } from "@/components/product/product-card";
import { WirelessVsZigbeeContent } from "@/components/protocols/wireless-vs-zigbee-content";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

type ProtocolPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return PROTOCOLS.map((protocol) => ({ slug: protocol.slug }));
}

export async function generateMetadata({
  params,
}: ProtocolPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const protocol = getProtocol(slug);
  if (!protocol) return {};
  const t = await getTranslations({ locale, namespace: "protocols" });
  return {
    title: `${pickLocalized(protocol.name, isAppLocale(locale) ? locale : "ar")} — ${t("title")}`,
    description: pickLocalized(protocol.description, isAppLocale(locale) ? locale : "ar"),
    alternates: {
      canonical: `/${locale}/protocols/${slug}`,
      languages: {
        ar: `/ar/protocols/${slug}`,
        en: `/en/protocols/${slug}`,
        "x-default": `/en/protocols/${slug}`,
      },
    },
  };
}

export default async function ProtocolDetailPage({
  params,
}: ProtocolPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const protocol = getProtocol(slug);
  if (!protocol) notFound();

  const t = await getTranslations("protocols");
  const tNav = await getTranslations("nav");
  const appLocale = isAppLocale(locale) ? locale : "ar";
  const catalog = await getCatalog();
  const tag = catalog.tags.find((item) => item.slug === protocol.tagSlug);
  const products = tag
    ? catalog.products.filter((product) => product.tagIds.includes(tag.id))
    : [];

  const brandById = new Map(catalog.brands.map((brand) => [brand.id, brand]));
  const categoryById = new Map(
    catalog.categories.map((category) => [category.id, category]),
  );

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: protocol.faqs.map((faq) => ({
      "@type": "Question",
      name: pickLocalized(faq.question, appLocale),
      acceptedAnswer: {
        "@type": "Answer",
        text: pickLocalized(faq.answer, appLocale),
      },
    })),
  };

  return (
    <Container className="py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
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
        <Link href="/protocols" className="hover:text-brand-700">
          {tNav("protocols")}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-brand-deep">
          {pickLocalized(protocol.name, appLocale)}
        </span>
      </nav>

      <header className="mt-6 max-w-3xl">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/60 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-brand-700 backdrop-blur-sm">
          <Radio className="size-3.5" />
          {pickLocalized(protocol.tagline, appLocale)}
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-brand-deep sm:text-5xl">
          {pickLocalized(protocol.name, appLocale)}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-ink sm:text-base">
          {pickLocalized(protocol.description, appLocale)}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {tag && (
            <Button asChild>
              <Link href={`/shop?tag=${tag.slug}`}>{t("shopProtocol")}</Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/protocols">
              <ArrowLeft className="size-4 rtl:-scale-x-100" /> {t("back")}
            </Link>
          </Button>
        </div>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-border/70 bg-white/70 p-6 shadow-soft">
            <h2 className="font-display text-xl font-semibold text-brand-deep">
              {t("howItWorks")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {pickLocalized(protocol.howItWorks, appLocale)}
            </p>
            <div className="mt-4 rounded-2xl bg-brand-50/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                {t("hubTitle")}
              </p>
              <p className="mt-1 text-sm text-brand-deep">
                {pickLocalized(protocol.hub, appLocale)}
              </p>
            </div>
          </section>

          <div className="grid gap-6 sm:grid-cols-2">
            <section className="rounded-3xl border border-border/70 bg-white/70 p-6 shadow-soft">
              <h2 className="font-display text-xl font-semibold text-brand-deep">
                {t("prosTitle")}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {protocol.pros.map((item, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand-600" />
                    <span>{pickLocalized(item, appLocale)}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="rounded-3xl border border-border/70 bg-white/70 p-6 shadow-soft">
              <h2 className="font-display text-xl font-semibold text-brand-deep">
                {t("consTitle")}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {protocol.cons.map((item, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Minus className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <span>{pickLocalized(item, appLocale)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="rounded-3xl border border-border/70 bg-white/70 p-6 shadow-soft">
            <h2 className="font-display text-xl font-semibold text-brand-deep">
              {t("bestForTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {pickLocalized(protocol.bestFor, appLocale)}
            </p>
          </section>

          {protocol.slug === "zigbee" && (
            <section className="rounded-3xl border border-border/70 bg-white/70 p-6 shadow-soft">
              <WirelessVsZigbeeContent compact />
            </section>
          )}

          <section className="rounded-3xl border border-border/70 bg-white/70 p-6 shadow-soft">
            <h2 className="font-display text-xl font-semibold text-brand-deep">
              {t("faqTitle")}
            </h2>
            <div className="mt-3 divide-y divide-border/70">
              {protocol.faqs.map((faq, index) => (
                <details key={index} className="group py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-brand-deep [&::-webkit-details-marker]:hidden">
                    {pickLocalized(faq.question, appLocale)}
                    <Plus className="size-4 shrink-0 text-brand-600 transition-transform duration-200 group-open:rotate-45" />
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {pickLocalized(faq.answer, appLocale)}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-3xl border border-border/70 bg-brand-deep p-6 text-white shadow-soft">
            <Wrench className="size-6 text-white/80" />
            <h2 className="mt-3 font-display text-xl font-semibold">
              {t("installationTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              {t("installationText")}
            </p>
            <Button asChild className="mt-4 w-full" variant="secondary">
              <Link href="/installations">{t("installationCta")}</Link>
            </Button>
          </div>
        </aside>
      </div>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold text-brand-deep">
          {t("productsTitle")}
        </h2>
        {products.length > 0 ? (
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={toProductCardData(product, brandById.get(product.brandId))}
                detail={toProductDetailData(
                  product,
                  brandById.get(product.brandId),
                  categoryById.get(product.categoryId),
                )}
              />
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-2xl border border-dashed border-border bg-white/60 p-6 text-sm text-muted-foreground">
            {t("noProducts")}
          </p>
        )}
      </section>
    </Container>
  );
}
