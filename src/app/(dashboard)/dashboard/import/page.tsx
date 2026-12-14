import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireAdminSession } from "@/lib/auth/session";
import { ImportManager } from "./import-manager";

export default async function ImportPage() {
  await requireAdminSession();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-brand-deep">
            استيراد الأسعار والمخزون
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            ارفع ملف الأسعار والكميات وسيتم تحديث المنتجات تلقائيًا. المنتجات
            التي تصل كميتها إلى صفر تظهر «نفدت الكمية»، والكميات القليلة تظهر
            «باقي N قطع».
          </p>
        </div>
        <Link
          href="/dashboard/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-deep"
        >
          إدارة المنتجات
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="mt-6">
        <ImportManager />
      </div>
    </div>
  );
}
