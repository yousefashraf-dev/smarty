import { ArrowRight, Compass } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations("errors.notFound");

  return (
    <section className="container flex min-h-[70vh] items-center py-20">
      <div className="mx-auto max-w-lg text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-brand-50 text-brand-700">
          <Compass className="size-7" />
        </span>
        <p className="mt-6 font-display text-6xl font-semibold text-brand-200">
          {t("code")}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-brand-deep">
          {t("title")}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {t("description")}
        </p>
        <Button asChild className="mt-8">
          <Link href="/">
            {t("cta")}
            <ArrowRight className="rtl:-scale-x-100" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
