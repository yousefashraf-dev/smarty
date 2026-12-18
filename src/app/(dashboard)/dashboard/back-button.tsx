"use client";

import { usePathname, useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardBackButton() {
  const router = useRouter();
  const pathname = usePathname();

  if (!pathname || pathname === "/dashboard" || pathname.startsWith("/dashboard/login")) {
    return null;
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="gap-1.5"
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push("/dashboard");
      }}
    >
      <ArrowRight className="size-4" />
      رجوع
    </Button>
  );
}
