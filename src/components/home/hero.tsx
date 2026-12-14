"use client";

import { motion, useReducedMotion, cubicBezier, type Variants } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Lightbulb,
  LockKeyhole,
  Sparkles,
  Thermometer,
  Wifi,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { clientEnv } from "@/lib/env";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

const ease = cubicBezier(0.22, 1, 0.36, 1);

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.11, delayChildren: 0.05 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.75, ease } },
};

const floatingChips = [
  { label: "Zigbee", className: "start-[-6%] top-[16%]", Icon: Wifi },
  { label: "Matter", className: "end-[-4%] top-[38%]", Icon: Sparkles },
  { label: "Wi-Fi", className: "start-[4%] bottom-[12%]", Icon: Wifi },
];

export function Hero() {
  const t = useTranslations("home.hero");
  const locale = useLocale();
  const reducedMotion = useReducedMotion() ?? false;

  const whatsappMessage =
    locale === "ar"
      ? "مرحباً سمارتي، عايز استشارة عن تجهيز بيت ذكي."
      : "Hello Smarty, I'd like a smart-home consultation.";

  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-20">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <motion.div
            variants={containerVariants}
            initial={reducedMotion ? "visible" : "hidden"}
            animate="visible"
            className="text-start"
          >
            <motion.p
              variants={itemVariants}
              className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/60 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-700 backdrop-blur-sm"
            >
              <span className="size-1.5 rounded-full bg-brand-500" />
              {t("eyebrow")}
            </motion.p>

            <motion.h1
              variants={itemVariants}
              className="mt-6 font-display text-[2.6rem] font-semibold leading-[1.08] tracking-tight text-brand-deep sm:text-6xl lg:text-[4.4rem]"
            >
              {t("title")}{" "}
              <span className="relative inline-block text-brand-500">
                {t("titleAccent")}
                <svg
                  className="absolute -bottom-2 start-0 h-3 w-full text-brand-300/80"
                  viewBox="0 0 200 12"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 9C48 3 152 3 198 9"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted-ink sm:text-lg"
            >
              {t("subtitle")}
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Button asChild size="lg" className="group">
                <Link href="/shop">
                  {t("ctaShop")}
                  <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a
                  href={`https://wa.me/${clientEnv.whatsappNumber}?text=${encodeURIComponent(
                    whatsappMessage,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("ctaContact")}
                </a>
              </Button>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground"
            >
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-brand-500" />
                {locale === "ar" ? "ضمان أصلي معتمد" : "Authorised warranty"}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-brand-400" />
                {locale === "ar" ? "تركيب احترافي" : "Professional installation"}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-brand-900" />
                {locale === "ar" ? "توصيل لكل مصر" : "Delivery across Egypt"}
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease, delay: 0.2 }}
            className="relative mx-auto w-full max-w-md lg:max-w-none"
          >
            <div className="relative aspect-[4/5] w-full">
              <div className="absolute inset-0 rounded-3xl border border-brand-200/50 bg-gradient-to-br from-aqua/70 via-white to-brand-50/40 shadow-lift" />

              <div className="absolute inset-[7%] overflow-hidden rounded-3xl border border-white/70 bg-white/70 p-5 shadow-glass backdrop-blur-xl sm:p-7">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                      Smarty Home
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold text-brand-deep">
                      {locale === "ar" ? "غرفة المعيشة" : "Living room"}
                    </p>
                  </div>
                  <span className="flex items-center gap-1.5 rounded-full bg-brand-900/5 px-3 py-1 text-[10px] font-medium text-brand-800">
                    <span className="size-1.5 animate-pulse rounded-full bg-brand-500" />
                    {locale === "ar" ? "متصل" : "Online"}
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  {[
                    {
                      Icon: Lightbulb,
                      label: locale === "ar" ? "الإضاءة" : "Lighting",
                      value: locale === "ar" ? "٤ وحدات" : "4 devices",
                    },
                    {
                      Icon: Thermometer,
                      label: locale === "ar" ? "الحرارة" : "Climate",
                      value: "23°C",
                    },
                    {
                      Icon: LockKeyhole,
                      label: locale === "ar" ? "الأقفال" : "Locks",
                      value: locale === "ar" ? "مقفول" : "Locked",
                    },
                    {
                      Icon: Sparkles,
                      label: locale === "ar" ? "المشاهد" : "Scenes",
                      value: locale === "ar" ? "٣ مشاهد" : "3 scenes",
                    },
                  ].map(({ Icon, label, value }) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-border/60 bg-white/80 p-4 transition-transform duration-500 hover:-translate-y-0.5"
                    >
                      <Icon className="size-5 text-brand-600" />
                      <p className="mt-3 text-xs text-muted-foreground">{label}</p>
                      <p className="mt-0.5 text-sm font-semibold text-brand-deep">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-2xl bg-brand-deep p-4 text-white">
                  <div className="flex items-center justify-between text-xs text-white/70">
                    <span>{locale === "ar" ? "السيناريو الصباحي" : "Morning scene"}</span>
                    <span>07:00</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-full bg-white/15">
                      <div className="h-full w-2/3 rounded-full bg-brand-400" />
                    </div>
                    <span className="text-[10px] text-white/70">
                      {locale === "ar" ? "نشط" : "Active"}
                    </span>
                  </div>
                  <p className="mt-3 text-[11px] leading-relaxed text-white/60">
                    {locale === "ar"
                      ? "إضاءة دافئة، ستائر مفتوحة، وتكييف على ٢٣°."
                      : "Warm light, curtains open, climate at 23°."}
                  </p>
                </div>
              </div>

              {floatingChips.map(({ label, className, Icon }, index) => (
                <motion.div
                  key={label}
                  animate={
                    reducedMotion
                      ? undefined
                      : { y: [0, index % 2 === 0 ? -9 : 9, 0] }
                  }
                  transition={{
                    duration: 6 + index,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                  }}
                  className={`absolute z-20 ${className}`}
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-brand-deep shadow-soft backdrop-blur">
                    <Icon className="size-3.5 text-brand-600" />
                    {label}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="mt-14 hidden items-center gap-3 text-xs uppercase tracking-[0.28em] text-muted-foreground lg:flex"
        >
          <ArrowDown className="size-4 animate-bounce" />
          {t("scroll")}
        </motion.div>
      </Container>
    </section>
  );
}
