"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { MonitorX, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

function SceneFallback({ nightMode }: { nightMode?: boolean }) {
  const t = useTranslations("experience");

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-4 px-5 pb-16 pt-20 text-center",
        nightMode ? "text-white/80" : "text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "grid size-14 place-items-center rounded-full",
          nightMode ? "bg-white/10 text-white/80" : "bg-brand-50 text-brand-700",
        )}
      >
        <MonitorX className="size-6" />
      </span>
      <div className="max-w-md">
        <p
          className={cn(
            "font-display text-lg font-semibold",
            nightMode ? "text-white" : "text-brand-deep",
          )}
        >
          {t("webgl.title")}
        </p>
        <p className="mt-2 text-sm leading-relaxed">{t("webgl.description")}</p>
        <p className="mt-2 text-xs leading-relaxed opacity-80">
          {t("webgl.hint")}
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        className="gap-2"
        onClick={() => window.location.reload()}
      >
        <RefreshCw className="size-4" />
        {t("webgl.retry")}
      </Button>
    </div>
  );
}

interface SceneErrorBoundaryProps {
  children: ReactNode;
  nightMode?: boolean;
}

interface SceneErrorBoundaryState {
  failed: boolean;
}

class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  override state: SceneErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { failed: true };
  }

  override componentDidCatch(error: unknown) {
    console.error("[smarty] 3D scene failed to render", error);
  }

  override render() {
    if (this.state.failed) {
      return <SceneFallback nightMode={this.props.nightMode} />;
    }
    return this.props.children;
  }
}

export interface SceneGuardProps {
  children: ReactNode;
  nightMode?: boolean;
  onSupportChange?: (supported: boolean) => void;
}

/**
 * Guards the WebGL scene: Three.js requires WebGL 2.0, and on browsers with
 * hardware acceleration disabled `new WebGLRenderer()` throws, which used to
 * take down the whole page. We detect support first and catch render errors so
 * the rest of the demo (phone mockup, controls) keeps working.
 */
export function SceneGuard({
  children,
  nightMode,
  onSupportChange,
}: SceneGuardProps) {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    const ok = hasWebGL2();
    setSupported(ok);
    onSupportChange?.(ok);
  }, [onSupportChange]);

  if (supported === null) {
    return <div className="h-full w-full" aria-hidden="true" />;
  }

  if (!supported) {
    return <SceneFallback nightMode={nightMode} />;
  }

  return (
    <SceneErrorBoundary nightMode={nightMode}>{children}</SceneErrorBoundary>
  );
}
