import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/layout/container";
import { CartCheckout } from "@/components/cart/cart-checkout";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "cart" });
  return {
    title: t("title"),
    description: t("emptyDescription"),
    robots: { index: false, follow: false },
    alternates: {
      canonical: `/${locale}/cart`,
    },
  };
}

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("cart");
  const tNav = await getTranslations("nav");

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
        <span className="text-brand-deep">{t("title")}</span>
      </nav>

      <header className="mt-6 max-w-2xl">
        <h1 className="font-display text-4xl font-semibold leading-tight text-brand-deep sm:text-5xl">
          {t("title")}
        </h1>
      </header>

      <CartCheckout />
    </Container>
  );
}
