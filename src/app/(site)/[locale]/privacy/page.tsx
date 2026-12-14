import type { Metadata } from "next";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { PRIVACY_PAGE } from "@/data/static-pages";
import { ContentPage } from "@/components/shared/content-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale = isAppLocale(locale) ? locale : "ar";
  return {
    title: pickLocalized(PRIVACY_PAGE.title, appLocale),
    description: pickLocalized(PRIVACY_PAGE.intro, appLocale),
    alternates: {
      canonical: `/${locale}/privacy`,
      languages: { ar: "/ar/privacy", en: "/en/privacy", "x-default": "/en/privacy" },
    },
  };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <ContentPage locale={locale} content={PRIVACY_PAGE} />;
}
