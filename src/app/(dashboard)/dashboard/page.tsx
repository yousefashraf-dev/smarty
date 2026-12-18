import Link from "next/link";
import {
  ClipboardList,
  FolderTree,
  ImageIcon,
  Package,
  Settings,
  Upload,
} from "lucide-react";
import { requireAdminSession } from "@/lib/auth/session";

export default async function DashboardPage() {
  await requireAdminSession();
  const cards = [
    {
      href: "/dashboard/orders",
      title: "الطلبات",
      desc: "راجع طلبات العملاء وبياناتهم، أكّد الطلب والدفع والشحن، أو احذف الطلب.",
      Icon: ClipboardList,
    },
    {
      href: "/dashboard/products",
      title: "المنتجات",
      desc: "اختار شركة أو قسم، اعرض المنتجات المنشورة، وأضف أو عدّل منتجًا بسهولة.",
      Icon: Package,
    },
    {
      href: "/dashboard/taxonomy",
      title: "الأقسام والبراندات",
      desc: "نظّم الأقسام والبراندات والتاجات المستخدمة في الفلاتر.",
      Icon: FolderTree,
    },
    {
      href: "/dashboard/import",
      title: "استيراد الأسعار والمخزون",
      desc: "ارفع ملف CSV/Excel لتحديث الأسعار والكميات والتفاصيل تلقائيًا.",
      Icon: Upload,
    },
    {
      href: "/dashboard/banners",
      title: "البانرات والسلايدر",
      desc: "ارفع صور العروض والهيرو، رتّبها وفعّلها.",
      Icon: ImageIcon,
    },
    {
      href: "/dashboard/settings",
      title: "إعدادات المتجر",
      desc: "الواتساب، بيانات التواصل، السوشيال والتوصيل.",
      Icon: Settings,
    },
  ];
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-brand-deep">
        لوحة تحكم سمارتي
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        أدر منتجاتك وتصنيفاتك وإعدادات المتجر من مكان واحد.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ href, title, desc, Icon }) => (
          <Link
            key={href}
            href={href}
            className="rounded-2xl border border-border/70 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <Icon className="size-5" />
            </span>
            <h2 className="mt-4 font-semibold text-brand-deep">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
