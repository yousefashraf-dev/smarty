import { ArrowUpRight, Box, MousePointerClick, Smartphone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { ExperiencePreview } from "@/components/experience/experience-preview";

export async function HomeExperience() {
  const t = await getTranslations("home.experience");
  const tp = await getTranslations("home.experience.preview");

  return (
    <Container className="mt-16 sm:mt-20">
      <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-white via-white to-brand-50/80 p-5 shadow-lift sm:p-8 lg:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[1.02fr_0.98fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/70 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-700">
              <span className="size-1.5 rounded-full bg-brand-500" />
              {t("eyebrow")}
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-brand-deep sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-ink sm:text-base">
              {t("description")}
            </p>

            <ul className="mt-5 flex flex-wrap gap-2 text-[11px] font-medium text-muted-ink">
              {[
                { Icon: Box, label: t("features.house") },
                { Icon: MousePointerClick, label: t("features.interactive") },
                { Icon: Smartphone, label: t("features.phone") },
              ].map(({ Icon, label }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-white/70 px-2.5 py-1"
                >
                  <Icon className="size-3.5 text-brand-600" />
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="/experience">
                  {t("cta")}
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
              <span className="text-xs text-muted-foreground">{t("hint")}</span>
            </div>
          </div>

          <ExperiencePreview
            className="aspect-[4/3] w-full"
            lightsLabel={tp("lights")}
            badge={tp("badge")}
            labels={{
              living: tp("living"),
              kitchen: tp("kitchen"),
              bedroom: tp("bedroom"),
            }}
          />
        </div>
      </div>
    </Container>
  );
}
