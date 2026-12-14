import type { Metadata } from "next";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { SHIPPING_PAGE } from "@/data/static-pages";
import { ContentPage } from "@/components/shared/content-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale = isAppLocale(locale) ? locale : "ar";
  return {
    title: pickLocalized(SHIPPING_PAGE.title, appLocale),
    description: pickLocalized(SHIPPING_PAGE.intro, appLocale),
    alternates: {
      canonical: `/${locale}/shipping`,
      languages: { ar: "/ar/shipping", en: "/en/shipping", "x-default": "/en/shipping" },
    },
  };
}

export default async function ShippingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <ContentPage locale={locale} content={SHIPPING_PAGE} />;
}
