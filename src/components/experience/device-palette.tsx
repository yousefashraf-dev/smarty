"use client";

import { useMemo, useState } from "react";
import { Play, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import {
  DEVICE_CATEGORIES,
  DEVICE_CATEGORY,
  DEVICE_KINDS,
  type DemoDevice,
  type DeviceCategory,
  type DeviceKind,
  type RoomId,
} from "@/lib/experience/data";
import { DEVICE_ICONS } from "@/components/experience/device-icons";

type Filter = DeviceCategory | "all";

export interface DevicePaletteProps {
  devices: DemoDevice[];
  activeKind: DeviceKind | null;
  selectedRoom: RoomId | null;
  onSelectKind: (kind: DeviceKind | null) => void;
  onAdd: (kind: DeviceKind, roomId: RoomId) => void;
  onTest: (device: DemoDevice) => void;
}

export function DevicePalette({
  devices,
  activeKind,
  selectedRoom,
  onSelectKind,
  onAdd,
  onTest,
}: DevicePaletteProps) {
  const t = useTranslations("experience");
  const [filter, setFilter] = useState<Filter>("all");

  const kinds = useMemo(
    () =>
      filter === "all"
        ? DEVICE_KINDS
        : DEVICE_KINDS.filter((kind) => DEVICE_CATEGORY[kind] === filter),
    [filter],
  );

  return (
    <section className="rounded-2xl border border-border/70 bg-white/70 p-4 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-brand-deep">
            {t("library.title")}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("library.description")}
          </p>
        </div>
        {activeKind && (
          <button
            type="button"
            onClick={() => onSelectKind(null)}
            className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[10px] font-semibold text-brand-deep transition-colors hover:bg-white"
          >
            <X className="size-3" />
            {t("library.cancel")}
          </button>
        )}
      </div>

      <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {(["all", ...DEVICE_CATEGORIES] as Filter[]).map((category) => {
          const active = filter === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(category)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
                active
                  ? "border-brand-500 bg-brand-500 text-white"
                  : "border-border/80 bg-white text-muted-foreground hover:border-brand-300 hover:text-brand-deep",
              )}
            >
              {t(`library.categories.${category}`)}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {kinds.map((kind) => {
          const Icon = DEVICE_ICONS[kind];
          const placed = devices.filter((device) => device.kind === kind);
          const count = placed.length;
          const active = activeKind === kind;
          const alreadyPlaced = Boolean(
            selectedRoom &&
              placed.some((device) => device.roomId === selectedRoom),
          );
          const canAdd = Boolean(selectedRoom) && !alreadyPlaced;
          const testDevice =
            placed.find((device) => device.roomId === selectedRoom) ?? placed[0];

          return (
            <div
              key={kind}
              className={cn(
                "flex flex-col rounded-xl border p-2.5 transition-colors",
                active
                  ? "border-brand-500 bg-brand-50/80 shadow-soft"
                  : "border-border/70 bg-white/80 hover:border-brand-200",
              )}
            >
              <button
                type="button"
                onClick={() => onSelectKind(active ? null : kind)}
                aria-pressed={active}
                className="flex flex-1 flex-col items-start text-start"
              >
                <span className="flex w-full items-start justify-between gap-1">
                  <span
                    className={cn(
                      "grid size-8 place-items-center rounded-lg",
                      active
                        ? "bg-brand-500 text-white"
                        : "bg-brand-50 text-brand-700",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  {count > 0 && (
                    <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">
                      {count}
                    </span>
                  )}
                </span>
                <span className="mt-2 text-[11px] font-semibold leading-tight text-brand-deep">
                  {t(`devices.${kind}.name`)}
                </span>
                <span className="mt-1 line-clamp-2 text-[10px] leading-snug text-muted-foreground">
                  {t(`devices.${kind}.description`)}
                </span>
              </button>

              <div className="mt-2 flex items-center gap-1">
                <button
                  type="button"
                  disabled={!canAdd}
                  onClick={() => {
                    if (selectedRoom) onAdd(kind, selectedRoom);
                  }}
                  title={alreadyPlaced ? t("library.alreadyPlaced") : t("library.add")}
                  aria-label={
                    alreadyPlaced ? t("library.alreadyPlaced") : t("library.add")
                  }
                  className={cn(
                    "grid size-7 place-items-center rounded-lg border transition-colors",
                    canAdd
                      ? "border-brand-200 bg-white text-brand-700 hover:border-brand-400 hover:bg-brand-50"
                      : "cursor-not-allowed border-border/60 bg-white/50 text-muted-foreground/50",
                  )}
                >
                  <Plus className="size-3.5" />
                </button>
                {testDevice && (
                  <button
                    type="button"
                    onClick={() => onTest(testDevice)}
                    title={t("library.test")}
                    aria-label={t("library.test")}
                    className="grid size-7 place-items-center rounded-lg border border-brand-200 bg-white text-brand-700 transition-colors hover:border-brand-400 hover:bg-brand-50"
                  >
                    <Play className="size-3.5 fill-current" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">
        {t("library.hint")}
      </p>
    </section>
  );
}
