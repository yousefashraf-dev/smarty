import { requireAdminSession } from "@/lib/auth/session";
import { OrdersManager } from "./orders-manager";

export default async function OrdersPage() {
  await requireAdminSession();
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-brand-deep">
        الطلبات
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        طلبات العملاء المحفوظة من صفحة السلة: راجع بيانات العميل، أكّد الطلب،
        سجّل الدفع والشحن، أو احذف الطلب.
      </p>
      <OrdersManager />
    </div>
  );
}
