import { requireAdminSession } from "@/lib/auth/session";
import { ProductsManager } from "./products-manager";

export default async function ProductsPage() {
  await requireAdminSession();
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-brand-deep">
            المنتجات
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            أضف المنتج بكل تفاصيله: الصور، السعر، المخزون، المتغيرات، الخيارات، المواصفات والمحتوى.
          </p>
        </div>
      </div>
      <ProductsManager />
    </div>
  );
}
