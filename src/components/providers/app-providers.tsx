"use client";

import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import type { SiteSettings } from "@/types/models";
import { SiteSettingsProvider } from "@/components/providers/site-settings-provider";

export function AppProviders({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: React.ReactNode;
}) {
  return (
    <SiteSettingsProvider settings={settings}>
      <MotionConfig
        reducedMotion="user"
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
        <Toaster
          position="top-center"
          dir="auto"
          toastOptions={{
            className:
              "!rounded !border-border !bg-card !text-foreground !shadow-none",
          }}
        />
      </MotionConfig>
    </SiteSettingsProvider>
  );
}
