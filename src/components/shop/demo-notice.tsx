import { FlaskConical } from "lucide-react";
import { getTranslations } from "next-intl/server";

export async function DemoNotice() {
  const t = await getTranslations("shop");

  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-brand-200/70 bg-brand-50/70 px-4 py-3 text-xs leading-relaxed text-brand-800">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-brand-600" />
      <p>{t("demoNotice")}</p>
    </div>
  );
}
