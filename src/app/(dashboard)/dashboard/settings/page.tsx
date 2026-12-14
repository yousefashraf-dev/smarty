import { requireAdminSession } from "@/lib/auth/session";
import { SettingsManager } from "./settings-manager";

export default async function SettingsPage() {
  await requireAdminSession();
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-brand-deep">
        إعدادات المتجر
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        بيانات التواصل، رقم الواتساب، روابط السوشيال (تظهر في الفوتر بعد إضافتها)،
        التوصيل والـ SEO.
      </p>
      <SettingsManager />
    </div>
  );
}
