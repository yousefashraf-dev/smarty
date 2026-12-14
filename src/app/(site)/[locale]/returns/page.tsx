import type { Metadata } from "next";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { RETURNS_PAGE } from "@/data/static-pages";
import { ContentPage } from "@/components/shared/content-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale = isAppLocale(locale) ? locale : "ar";
  return {
    title: pickLocalized(RETURNS_PAGE.title, appLocale),
    description: pickLocalized(RETURNS_PAGE.intro, appLocale),
    alternates: {
      canonical: `/${locale}/returns`,
      languages: { ar: "/ar/returns", en: "/en/returns", "x-default": "/en/returns" },
    },
  };
}

export default async function ReturnsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <ContentPage locale={locale} content={RETURNS_PAGE} />;
}
