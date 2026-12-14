"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { pickLocalized, type AppLocale } from "@/lib/format";
import type { Banner } from "@/types/models";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

export function PromoCarousel({ banners }: { banners: Banner[] }) {
  const locale = useLocale() as AppLocale;
  const items = banners.filter((b) => b.type === "promo" && b.image?.url);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    direction: locale === "ar" ? "rtl" : "ltr",
  });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit({ direction: locale === "ar" ? "rtl" : "ltr" });
  }, [emblaApi, locale]);

  useEffect(() => {
    if (!emblaApi || items.length < 2 || paused) return;
    const timer = window.setInterval(() => emblaApi.scrollNext(), 5000);
    return () => window.clearInterval(timer);
  }, [emblaApi, items.length, paused]);

  if (items.length === 0) return null;

  return (
    <Container>
      <section className="mt-10 sm:mt-14" aria-label="Promotions">
        <div
          ref={emblaRef}
          className="overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div className="flex touch-pan-y">
            {items.map((banner) => {
              const alt =
                pickLocalized(banner.image?.alt ?? banner.title, locale) ||
                "Promotion";
              const href = banner.ctaHref?.trim();
              const eyebrow = pickLocalized(banner.eyebrow, locale);
              const title = pickLocalized(banner.title, locale);
              const subtitle = pickLocalized(banner.subtitle, locale);
              const ctaLabel = pickLocalized(banner.ctaLabel, locale);
              const hasCopy = Boolean(eyebrow || title || subtitle || ctaLabel);
              const content = (
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/60 bg-brand-50 shadow-soft">
                  <Image
                    src={banner.image!.url}
                    alt={alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-luxury hover:scale-[1.03]"
                  />
                  {hasCopy && (
                    <>
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(to_top,rgba(8,12,20,0.86)_0%,rgba(8,12,20,0.5)_45%,rgba(8,12,20,0)_100%)]"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                        {eyebrow && (
                          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/80">
                            {eyebrow}
                          </p>
                        )}
                        {title && (
                          <p className="mt-1.5 font-display text-xl font-semibold leading-snug sm:text-2xl">
                            {title}
                          </p>
                        )}
                        {subtitle && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/85">
                            {subtitle}
                          </p>
                        )}
                        {ctaLabel && (
                          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-deep">
                            {ctaLabel}
                            <ArrowLeft className="size-3.5 rtl:-scale-x-100" />
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );

              return (
                <div
                  key={banner.id}
                  className="min-w-0 flex-[0_0_100%] px-1.5 sm:flex-[0_0_50%] lg:flex-[0_0_33.3333%]"
                >
                  {href ? (
                    <Link href={href} aria-label={alt} className="block">
                      {content}
                    </Link>
                  ) : (
                    content
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {items.length > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            {items.map((banner, dotIndex) => (
              <button
                key={banner.id}
                type="button"
                onClick={() => emblaApi?.scrollTo(dotIndex)}
                aria-label={`Promotion ${dotIndex + 1}`}
                className={cn(
                  "h-2 rounded-full transition-all",
                  dotIndex === selected
                    ? "w-7 bg-brand-600"
                    : "w-2 bg-brand-300/70 hover:bg-brand-400",
                )}
              />
            ))}
          </div>
        )}
      </section>
    </Container>
  );
}
