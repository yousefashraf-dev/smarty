import Image from "next/image";
import { ArrowUpRight, Wrench } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

const PROJECTS = [
  { src: "/images/seed/projects/living.svg", key: "project1" as const },
  { src: "/images/seed/projects/villa.svg", key: "project2" as const },
  { src: "/images/seed/projects/office.svg", key: "project3" as const },
];

export async function HomeInstallations() {
  const t = await getTranslations("home.installations");

  return (
    <section className="mt-16 border-t border-border/70 bg-white/40">
      <Container className="py-12 sm:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_1.1fr]">
          <div>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-brand-deep sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-ink sm:text-base">
              {t("description")}
            </p>
            <Button asChild size="lg" className="mt-6 gap-2">
              <Link href="/installations">
                <Wrench className="size-4" />
                {t("cta")}
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
            {PROJECTS.map((project) => (
              <div
                key={project.key}
                className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-border/60 bg-muted"
              >
                <Image
                  src={project.src}
                  alt={t(project.key)}
                  fill
                  sizes="(max-width: 1024px) 45vw, 240px"
                  className="object-cover"
                />
                <span className="absolute inset-x-2 bottom-2 rounded-lg bg-white/85 px-2 py-1 text-[10px] font-medium text-brand-deep backdrop-blur">
                  {t(project.key)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
