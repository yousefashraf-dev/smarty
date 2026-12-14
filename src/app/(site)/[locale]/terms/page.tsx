import type { Metadata } from "next";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { TERMS_PAGE } from "@/data/static-pages";
import { ContentPage } from "@/components/shared/content-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale = isAppLocale(locale) ? locale : "ar";
  return {
    title: pickLocalized(TERMS_PAGE.title, appLocale),
    description: pickLocalized(TERMS_PAGE.intro, appLocale),
    alternates: {
      canonical: `/${locale}/terms`,
      languages: { ar: "/ar/terms", en: "/en/terms", "x-default": "/en/terms" },
    },
  };
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <ContentPage locale={locale} content={TERMS_PAGE} />;
}
