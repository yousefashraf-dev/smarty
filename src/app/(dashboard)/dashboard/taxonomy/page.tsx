import { requireAdminSession } from "@/lib/auth/session";
import { TaxonomyManager } from "./taxonomy-manager";

export default async function TaxonomyPage() {
  await requireAdminSession();
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-brand-deep">
        الأقسام والبراندات والتاجات
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        نظّم الكتالوج: أضف أو عدّل الأقسام، البراندات (مع اللوجو والموقع)،
        والتاجات المستخدمة في الفلاتر.
      </p>
      <TaxonomyManager />
    </div>
  );
}
