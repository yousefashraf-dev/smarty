import { requireAdminSession } from "@/lib/auth/session";
import { BannersManager } from "./banners-manager";

export default async function BannersPage() {
  await requireAdminSession();
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-brand-deep">البانرات والسلايدر</h1>
      <p className="mt-2 text-sm text-muted-foreground">ارفع صورة (Cloudinary)، احفظها في Firestore، وهتظهر تلقائيًا في هيرو الصفحة الرئيسية.</p>
      <BannersManager />
    </div>
  );
}
