import { cn } from "@/lib/utils";

const ROOMS = [
  { id: "living", left: 0, top: 0, width: 160, height: 130, color: "#e7d3b8", lamp: "78% 38%", on: true },
  { id: "kitchen", left: 163, top: 0, width: 157, height: 130, color: "#eceef2", lamp: "30% 45%", on: true },
  { id: "bedroom1", left: 0, top: 133, width: 105, height: 127, color: "#e2d0b6", lamp: "55% 55%", on: false },
  { id: "bedroom2", left: 108, top: 133, width: 105, height: 127, color: "#e7d3b8", lamp: "45% 50%", on: false },
  { id: "bathroom", left: 216, top: 133, width: 104, height: 127, color: "#dceaf0", lamp: "50% 55%", on: false },
] as const;

export interface ExperiencePreviewProps {
  className?: string;
  lightsLabel: string;
  badge: string;
  labels: { living: string; kitchen: string; bedroom: string };
}

export function ExperiencePreview({
  className,
  lightsLabel,
  badge,
  labels,
}: ExperiencePreviewProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-white/70 bg-[radial-gradient(circle_at_50%_25%,#ffffff_0%,#eef2f8_55%,#e2e8f1_100%)] shadow-lift",
        className,
      )}
    >
      <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,rgba(29,29,31,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(29,29,31,0.05)_1px,transparent_1px)] [background-size:36px_36px]" />

      <div className="absolute inset-0 flex items-center justify-center [perspective:1100px]">
        <div className="relative h-[230px] w-[280px] [transform:rotateX(58deg)_rotateZ(-38deg)] [transform-style:preserve-3d] sm:h-[260px] sm:w-[320px]">
          {ROOMS.map((room) => (
            <div
              key={room.id}
              className="absolute rounded-[8px]"
              style={{
                left: room.left,
                top: room.top,
                width: room.width,
                height: room.height,
                background: room.color,
                boxShadow:
                  "0 10px 0 rgba(210,210,215,0.95), 0 0 0 1px rgba(255,255,255,0.9), 0 22px 30px -18px rgba(29,29,31,0.45)",
              }}
            >
              <span
                className="absolute inset-0 rounded-[8px]"
                style={{
                  background: room.on
                    ? `radial-gradient(circle at ${room.lamp}, rgba(255,214,150,0.95) 0%, rgba(255,214,150,0.35) 26%, transparent 62%)`
                    : "transparent",
                }}
              />
              <span
                className="absolute size-2 rounded-full"
                style={{
                  left: "18%",
                  top: "22%",
                  background: "#0071e3",
                  boxShadow: "0 0 0 3px rgba(0,113,227,0.18)",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/85 px-2.5 py-1 text-[10px] font-semibold text-brand-deep shadow-sm backdrop-blur">
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
          3D
        </span>
        <span className="rounded-full border border-white/80 bg-white/85 px-2.5 py-1 text-[10px] font-medium text-muted-ink shadow-sm backdrop-blur">
          {badge}
        </span>
      </div>

      <div className="absolute bottom-4 end-4 w-[142px] rounded-[22px] border-[5px] border-[#1d1d1f] bg-[#1d1d1f] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)]">
        <div className="rounded-[17px] bg-gradient-to-b from-white to-[#eef2f8] p-2.5">
          <div className="mx-auto mb-1.5 h-1 w-8 rounded-full bg-[#1d1d1f]" />
          <p className="text-[7px] font-semibold uppercase tracking-[0.16em] text-[#86868b]">
            Smarty Home
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-[#1d1d1f]">
            {lightsLabel}
          </p>
          <div className="mt-2 space-y-1">
            {[
              { label: labels.living, on: true },
              { label: labels.kitchen, on: true },
              { label: labels.bedroom, on: false },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded-md bg-white px-1.5 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              >
                <span className="text-[7px] font-medium text-[#3a3a3c]">
                  {row.label}
                </span>
                <span
                  className={cn(
                    "relative h-2.5 w-4 rounded-full",
                    row.on ? "bg-[#34c759]" : "bg-[#d2d2d7]",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-[1px] size-[8px] rounded-full bg-white",
                      row.on ? "left-[7px]" : "left-[1px]",
                    )}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
