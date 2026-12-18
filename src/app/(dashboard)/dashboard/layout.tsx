import type { Metadata } from "next";
import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { fontVariables } from "@/lib/fonts";
import { Logo } from "@/components/brand/logo";
import { verifyAdminSession } from "@/lib/auth/session";
import { LogoutButton } from "./logout-button";
import { OrdersBell } from "./orders-bell";
import { DashboardBackButton } from "./back-button";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Smarty Dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await verifyAdminSession();

  return (
    <html lang="ar" dir="rtl" className={fontVariables}>
      <body className="min-h-dvh bg-surface font-sans text-foreground">
        <div className="flex min-h-dvh flex-col">
          <header className="sticky top-0 z-30 border-b border-border/70 bg-white/80 backdrop-blur">
            <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
              <div className="flex items-center gap-3">
                <Logo showArabic />
                <span
                  className="hidden size-9 place-items-center rounded-full bg-brand-50 text-brand-700 sm:grid"
                  title="لوحة التحكم"
                  aria-label="لوحة التحكم"
                >
                  <LayoutDashboard className="size-4" />
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {session && <DashboardBackButton />}
                {session && <OrdersBell />}
                {session && <LogoutButton />}
                <Link
                  href="/ar"
                  className="rounded-full border border-border bg-white px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-brand-700"
                >
                  العودة للمتجر
                </Link>
              </div>
            </div>
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
