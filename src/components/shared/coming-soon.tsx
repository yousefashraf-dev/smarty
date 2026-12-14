import { ArrowRight, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

interface ComingSoonProps {
  title: string;
  phase?: string;
  query?: string;
}

export async function ComingSoon({ title, phase, query }: ComingSoonProps) {
  const t = await getTranslations("common");

  return (
    <section className="container flex min-h-[62vh] items-center py-16 sm:py-24">
      <div className="mx-auto w-full max-w-xl rounded-3xl border border-border/70 bg-white/70 p-8 text-center shadow-soft sm:p-12">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
          <Sparkles className="size-6" />
        </span>

        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-brand-600">
          {t("comingSoon")}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-brand-deep sm:text-4xl">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t("comingSoonDescription")}
        </p>

        {query && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-brand-50 px-4 py-1.5 text-sm text-brand-800">
            <span className="text-muted-foreground">{t("search")}:</span>
            <span className="font-semibold">{query}</span>
          </p>
        )}

        {phase && (
          <p className="mt-4 inline-flex items-center rounded-full border border-brand-200/70 bg-brand-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-700">
            {phase}
          </p>
        )}

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/">
              {t("backHome")}
              <ArrowRight className="rtl:-scale-x-100" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
