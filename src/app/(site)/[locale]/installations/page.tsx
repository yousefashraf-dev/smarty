import type { Metadata } from "next";
import Image from "next/image";
import { ClipboardCheck, PhoneCall, Wrench } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/layout/container";
import { ProjectForm } from "@/components/installations/project-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "installations" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/installations`,
      languages: {
        ar: "/ar/installations",
        en: "/en/installations",
        "x-default": "/en/installations",
      },
    },
  };
}

const PROJECTS = [
  { src: "/images/seed/projects/living.svg", label: "Living room" },
  { src: "/images/seed/projects/villa.svg", label: "Villa" },
  { src: "/images/seed/projects/kitchen.svg", label: "Kitchen" },
  { src: "/images/seed/projects/office.svg", label: "Office" },
  { src: "/images/seed/projects/bedroom.svg", label: "Bedroom" },
  { src: "/images/seed/projects/majlis.svg", label: "Majlis" },
];

export default async function InstallationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("installations");
  const tNav = await getTranslations("nav");

  const steps = [
    { title: t("step1Title"), text: t("step1Text"), Icon: ClipboardCheck },
    { title: t("step2Title"), text: t("step2Text"), Icon: Wrench },
    { title: t("step3Title"), text: t("step3Text"), Icon: PhoneCall },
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
        <span className="text-brand-deep">{tNav("installations")}</span>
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

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
              {t("projectsTitle")}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("projectsDescription")}
            </p>
          </div>
        </div>

        <div className="marquee mt-6 overflow-hidden rounded-3xl border border-border/70 bg-white/50 p-3">
          <div className="marquee-track flex w-max gap-3">
            {[...PROJECTS, ...PROJECTS].map((project, index) => (
              <div
                key={`${project.src}-${index}`}
                className="relative aspect-[3/2] w-[260px] shrink-0 overflow-hidden rounded-2xl bg-muted sm:w-[320px]"
              >
                <Image
                  src={project.src}
                  alt={project.label}
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-12 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
              {t("processTitle")}
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {steps.map(({ title, text, Icon }, index) => (
                <div
                  key={title}
                  className="rounded-2xl border border-border/70 bg-white/70 p-5 shadow-soft"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="size-5" />
                  </span>
                  <p className="mt-3 text-[11px] font-semibold text-muted-foreground">
                    0{index + 1}
                  </p>
                  <h3 className="mt-1 font-semibold text-brand-deep">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {text}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <ProjectForm />
      </div>
    </Container>
  );
}
