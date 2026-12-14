"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const QUESTIONS = [
  { key: "q1", yes: "q1Yes", no: "q1No" },
  { key: "q2", yes: "q2Yes", no: "q2No" },
  { key: "q3", yes: "q3Yes", no: "q3No" },
] as const;

export function ProtocolSelector() {
  const t = useTranslations("protocol.selector");
  const [answers, setAnswers] = useState<(boolean | null)[]>([
    null,
    null,
    null,
  ]);

  const answered = answers.filter((answer) => answer !== null).length;
  const complete = answered === QUESTIONS.length;
  const zigbeeScore = answers.filter((answer) => answer === true).length;
  const recommendZigbee = complete && zigbeeScore >= 2;

  function answer(index: number, value: boolean) {
    setAnswers((current) =>
      current.map((item, position) => (position === index ? value : item)),
    );
  }

  return (
    <section className="rounded-3xl border border-brand-200/70 bg-white/70 p-5 shadow-soft sm:p-7">
      <div className="flex items-center gap-2 text-brand-700">
        <Sparkles className="size-4" />
        <h2 className="font-display text-lg font-semibold text-brand-deep">
          {t("title")}
        </h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>

      <ol className="mt-5 space-y-4">
        {QUESTIONS.map((question, index) => (
          <li key={question.key} className="rounded-2xl bg-brand-50/50 p-4">
            <p className="text-sm font-medium text-foreground">
              <span className="me-2 text-brand-600">{index + 1}.</span>
              {t(question.key)}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => answer(index, true)}
                aria-pressed={answers[index] === true}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors",
                  answers[index] === true
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-brand-200 bg-white text-brand-700 hover:border-brand-500",
                )}
              >
                {t(question.yes)}
              </button>
              <button
                type="button"
                onClick={() => answer(index, false)}
                aria-pressed={answers[index] === false}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors",
                  answers[index] === false
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-brand-200 bg-white text-brand-700 hover:border-brand-500",
                )}
              >
                {t(question.no)}
              </button>
            </div>
          </li>
        ))}
      </ol>

      {complete && (
        <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/70 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            {t("resultTitle")}
          </p>
          <p className="mt-1.5 font-display text-lg font-semibold text-brand-deep">
            {recommendZigbee ? t("resultZigbee") : t("resultWifi")}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm" className="rounded-full">
              <Link
                href={
                  recommendZigbee ? "/shop?tag=zigbee" : "/shop?tag=wifi"
                }
              >
                {t("shop")}
              </Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-full"
              onClick={() => setAnswers([null, null, null])}
            >
              {t("reset")}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
