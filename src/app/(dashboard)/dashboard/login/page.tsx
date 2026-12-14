import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/auth/session";
import { LoginForm } from "./login-form";

export default async function DashboardLoginPage() {
  const session = await verifyAdminSession();
  if (session) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-border/70 bg-white p-8 shadow-soft sm:p-10">
      <h1 className="font-display text-2xl font-semibold text-brand-deep">
        تسجيل دخول الإدارة
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        اكتب باسورد الإدارة عشان تدخل لوحة التحكم وتدير البانرات.
      </p>
      <LoginForm />
    </div>
  );
}
