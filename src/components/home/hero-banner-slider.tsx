"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { pickLocalized, type AppLocale } from "@/lib/format";
import type { Banner } from "@/types/models";
import { Container } from "@/components/layout/container";

export function HeroBannerSlider({ banners }: { banners: Banner[] }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("common");
  const items = banners.filter((b) => b.type === "hero" && b.image?.url);
  const count = items.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  useEffect(() => {
    if (count > 0 && index >= count) setIndex(0);
  }, [count, index]);

  if (count === 0) return null;

  const current = items[index] ?? items[0]!;
  const alt =
    pickLocalized(current.image?.alt ?? current.title, locale) || "Smarty";
  const href = current.ctaHref?.trim();
  const eyebrow = pickLocalized(current.eyebrow, locale);
  const title = pickLocalized(current.title, locale);
  const subtitle = pickLocalized(current.subtitle, locale);
  const ctaLabel = pickLocalized(current.ctaLabel, locale);
  const hasCopy = Boolean(eyebrow || title || subtitle || ctaLabel);

  function onTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchX.current;
    const end = event.changedTouches[0]?.clientX;
    touchX.current = null;
    if (start == null || end == null) return;
    const delta = end - start;
    if (Math.abs(delta) < 40) return;
    const isRtl = locale === "ar";
    const forward = isRtl ? delta > 0 : delta < 0;
    if (forward) next();
    else prev();
  }

  return (
    <section
      className="relative overflow-hidden bg-brand-50"
      aria-label={t("heroRegion")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(event) => {
        touchX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={onTouchEnd}
      style={{ overflowX: 'hidden' }}
    >
      <div className="relative sm:aspect-[16/7] sm:min-h-[320px] sm:max-h-[640px]" style={{ width: '100%' }}>
        <div className="relative aspect-[16/11] w-full bg-brand-50 sm:absolute sm:inset-0 sm:aspect-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={current.image!.url}
                alt={alt}
                fill
                priority={index === 0}
                sizes="100%"
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>

          {hasCopy && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] hidden h-[62%] bg-[linear-gradient(to_top,rgba(8,12,20,0.82)_0%,rgba(8,12,20,0.55)_42%,rgba(8,12,20,0)_100%)] sm:block"
            />
          )}

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label={t("previousSlide")}
                className="absolute start-3 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-brand-deep shadow-soft backdrop-blur transition-colors hover:bg-white sm:start-6"
              >
                <ChevronLeft className="size-5 rtl:-scale-x-100" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label={t("nextSlide")}
                className="absolute end-3 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-brand-deep shadow-soft backdrop-blur transition-colors hover:bg-white sm:end-6"
              >
                <ChevronRight className="size-5 rtl:-scale-x-100" />
              </button>
              <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-2 sm:bottom-4">
                {items.map((banner, dotIndex) => (
                  <button
                    key={banner.id}
                    type="button"
                    onClick={() => setIndex(dotIndex)}
                    aria-label={t("slideLabel", { number: dotIndex + 1 })}
                    aria-current={dotIndex === index}
                    className={`h-2 rounded-full transition-all ${
                      dotIndex === index
                        ? "w-8 bg-white"
                        : "w-2 bg-white/55 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {hasCopy && (
          <div className="relative z-10 bg-white pb-7 pt-6 sm:absolute sm:inset-0 sm:flex sm:items-end sm:bg-transparent sm:pb-14 sm:pt-0">
            <Container>
              <div className="max-w-xl">
                {eyebrow && (
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-brand-700 sm:text-white/85">
                    {eyebrow}
                  </p>
                )}
                {title && (
                  <p className="mt-2 font-display text-2xl font-semibold leading-tight text-brand-deep sm:text-5xl sm:text-white">
                    {title}
                  </p>
                )}
                {subtitle && (
                  <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-muted-ink sm:mt-3 sm:text-base sm:text-white/90">
                    {subtitle}
                  </p>
                )}
                {href && ctaLabel && (
                  <Link
                    href={href}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-700 sm:mt-5 sm:bg-white sm:text-brand-deep sm:hover:bg-white/90"
                  >
                    {ctaLabel}
                    <ArrowLeft className="size-4 rtl:-scale-x-100" />
                  </Link>
                )}
              </div>
            </Container>
          </div>
        )}
      </div>
    </section>
  );
}
