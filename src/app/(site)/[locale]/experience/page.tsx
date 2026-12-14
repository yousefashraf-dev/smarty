import type { Metadata } from "next";
import {
  ArrowUpRight,
  MousePointerClick,
  PlayCircle,
  Smartphone,
  Sparkles,
  Wrench,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { ExperienceClient } from "@/components/experience/experience-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "experience" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/experience`,
      languages: {
        ar: "/ar/experience",
        en: "/en/experience",
        "x-default": "/en/experience",
      },
    },
  };
}

export default async function ExperiencePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("experience");
  const tNav = await getTranslations("nav");

  const steps = [
    {
      title: t("how.step1Title"),
      text: t("how.step1Text"),
      Icon: MousePointerClick,
    },
    { title: t("how.step2Title"), text: t("how.step2Text"), Icon: PlayCircle },
    { title: t("how.step3Title"), text: t("how.step3Text"), Icon: Smartphone },
  ];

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
        <span className="text-brand-deep">{tNav("experience")}</span>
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
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-white/60 px-3 py-1 text-[11px] font-medium text-muted-foreground">
          <Sparkles className="size-3 text-brand-500" />
          {t("note")}
        </p>
      </header>

      <section className="mt-8" aria-label={t("title")}>
        <ExperienceClient />
      </section>

      <section className="mt-14 rounded-3xl border border-border/70 bg-white/60 p-5 shadow-soft sm:p-8">
        <h2 className="font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
          {t("how.title")}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {steps.map(({ title, text, Icon }, index) => (
            <div
              key={title}
              className="rounded-2xl border border-border/60 bg-white/70 p-4"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon className="size-4" />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-400">
                  0{index + 1}
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold text-brand-deep">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 flex flex-col items-start justify-between gap-5 rounded-3xl bg-gradient-to-br from-brand-deep via-[#26262b] to-brand-deep p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">
            {t("cta.title")}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
            {t("cta.description")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button asChild size="lg" className="bg-white text-brand-deep hover:bg-white/90">
            <Link href="/shop">
              {t("cta.shop")}
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/25 bg-white/5 text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
          >
            <Link href="/installations">
              <Wrench className="size-4" />
              {t("cta.install")}
            </Link>
          </Button>
        </div>
      </section>
    </Container>
  );
}
