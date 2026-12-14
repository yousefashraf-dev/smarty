import type { Metadata } from "next";
import { ArrowUpRight, Radio } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { getCatalog } from "@/lib/catalog/data";
import { PROTOCOLS } from "@/data/protocols";
import { Container } from "@/components/layout/container";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "protocols" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/protocols`,
      languages: {
        ar: "/ar/protocols",
        en: "/en/protocols",
        "x-default": "/en/protocols",
      },
    },
  };
}

export default async function ProtocolsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("protocols");
  const tNav = await getTranslations("nav");
  const appLocale = isAppLocale(locale) ? locale : "ar";
  const catalog = await getCatalog();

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
        <span className="text-brand-deep">{tNav("protocols")}</span>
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

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {PROTOCOLS.map((protocol) => {
          const tag = catalog.tags.find((item) => item.slug === protocol.tagSlug);
          const count = tag
            ? catalog.products.filter((product) => product.tagIds.includes(tag.id))
                .length
            : 0;
          return (
            <Link
              key={protocol.slug}
              href={`/protocols/${protocol.slug}`}
              className="group flex flex-col rounded-3xl border border-border/70 bg-white/70 p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <Radio className="size-5" />
                </span>
                <span className="grid size-9 place-items-center rounded-full border border-border/70 text-muted-foreground transition-all group-hover:border-brand-300 group-hover:text-brand-700">
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </span>
              </div>
              <h2 className="mt-5 font-display text-2xl font-semibold text-brand-deep">
                {pickLocalized(protocol.name, appLocale)}
              </h2>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
                {pickLocalized(protocol.tagline, appLocale)}
              </p>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {pickLocalized(protocol.description, appLocale)}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                <span className="text-muted-foreground">
                  {count} {appLocale === "ar" ? "منتج" : "products"}
                </span>
                <span className="font-medium text-brand-700">{t("cardCta")}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </Container>
  );
}
