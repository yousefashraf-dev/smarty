import type { Metadata } from "next";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { ABOUT_PAGE } from "@/data/static-pages";
import { ContentPage } from "@/components/shared/content-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale = isAppLocale(locale) ? locale : "ar";
  return {
    title: pickLocalized(ABOUT_PAGE.title, appLocale),
    description: pickLocalized(ABOUT_PAGE.intro, appLocale),
    alternates: {
      canonical: `/${locale}/about`,
      languages: { ar: "/ar/about", en: "/en/about", "x-default": "/en/about" },
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <ContentPage locale={locale} content={ABOUT_PAGE} />;
}
