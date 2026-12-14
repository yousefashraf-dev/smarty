import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showArabic?: boolean;
  markOnly?: boolean;
}

export function Logo({ className, showArabic = false, markOnly = false }: LogoProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="Smarty / سمارتي"
    >
      <svg
        viewBox="0 0 40 40"
        className="size-8 shrink-0 md:size-9"
        role="img"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="4"
          fill="#FFFFFF"
          stroke="#1d1d1f"
          strokeOpacity="0.14"
        />
        <path
          d="M11.5 26.5V15l8.5 7.4L28.5 15v11.5"
          fill="none"
          stroke="#1d1d1f"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="10.5" r="2.2" fill="#0071e3" />
      </svg>

      {!markOnly && (
        <span className="flex flex-col leading-none">
          <span className="font-signature pe-1 text-[1.6rem] leading-none tracking-[0.015em] text-foreground md:text-[1.8rem]">
            Smarty
          </span>
          {showArabic && (
            <span className="mt-1.5 text-[0.68rem] font-normal tracking-[0.08em] text-muted-foreground">
              سمارتي
            </span>
          )}
        </span>
      )}
    </span>
  );
}
