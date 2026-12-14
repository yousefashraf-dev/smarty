import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { isAppLocale, pickLocalized } from "@/lib/format";
import { Container } from "@/components/layout/container";
import type { StaticPageContent } from "@/data/static-pages";

export async function ContentPage({
  locale,
  content,
}: {
  locale: string;
  content: StaticPageContent;
}) {
  setRequestLocale(locale);
  const appLocale = isAppLocale(locale) ? locale : "ar";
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
        <span className="text-brand-deep">
          {pickLocalized(content.title, appLocale)}
        </span>
      </nav>

      <header className="mx-auto mt-6 max-w-3xl">
        <h1 className="font-display text-4xl font-semibold leading-tight text-brand-deep sm:text-5xl">
          {pickLocalized(content.title, appLocale)}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-ink sm:text-base">
          {pickLocalized(content.intro, appLocale)}
        </p>
      </header>

      <div className="mx-auto mt-10 max-w-3xl space-y-5">
        {content.sections.map((section, index) => (
          <section
            key={index}
            className="rounded-3xl border border-border/70 bg-white/70 p-6 text-start shadow-soft"
          >
            <h2 className="font-display text-xl font-semibold text-brand-deep">
              {pickLocalized(section.title, appLocale)}
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-ink">
              {pickLocalized(section.body, appLocale)}
            </p>
          </section>
        ))}
      </div>
    </Container>
  );
}
