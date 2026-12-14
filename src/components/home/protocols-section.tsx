import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Network,
  Radio,
  Wifi,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { getCatalog } from "@/lib/catalog/data";
import { PROTOCOLS } from "@/data/protocols";
import { Container } from "@/components/layout/container";

const ICONS = {
  wifi: Wifi,
  zigbee: Network,
  matter: Boxes,
  "z-wave": Radio,
} as const;

export async function ProtocolsSection({ locale }: { locale: string }) {
  const t = await getTranslations("protocols");
  const appLocale = isAppLocale(locale) ? locale : "ar";
  const catalog = await getCatalog();

  return (
    <section className="mt-16 border-t border-border/70 bg-white/40">
      <Container className="py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-brand-600">
              {t("eyebrow")}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
              {t("title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t("description")}
            </p>
          </div>
          <Link
            href="/protocols"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 transition-colors hover:text-brand-deep"
          >
            {t("viewAll")}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROTOCOLS.map((protocol) => {
            const Icon = ICONS[protocol.slug];
            const tag = catalog.tags.find(
              (item) => item.slug === protocol.tagSlug,
            );
            const count = tag
              ? catalog.products.filter((product) =>
                  product.tagIds.includes(tag.id),
                ).length
              : 0;

            return (
              <Link
                key={protocol.slug}
                href={`/protocols/${protocol.slug}`}
                className="group flex flex-col rounded-3xl border border-border/70 bg-white/70 p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                    <Icon className="size-5" />
                  </span>
                  <span className="grid size-8 place-items-center rounded-full border border-border/70 text-muted-foreground transition-all group-hover:border-brand-300 group-hover:text-brand-700">
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-brand-deep">
                  {pickLocalized(protocol.name, appLocale)}
                </h3>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-600">
                  {pickLocalized(protocol.tagline, appLocale)}
                </p>
                <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {pickLocalized(protocol.description, appLocale)}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                  <span className="text-muted-foreground">
                    {count} {appLocale === "ar" ? "منتج" : "products"}
                  </span>
                  <span className="font-medium text-brand-700">
                    {t("cardCta")}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
