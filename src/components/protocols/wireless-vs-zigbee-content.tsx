import { Check, MessageCircle, Plus, Radio, Wifi } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSiteSettings } from "@/lib/settings/store";
import { whatsappHref } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ProtocolSelector } from "@/components/protocols/protocol-selector";

const ROW_KEYS = [
  "gateway",
  "routerLoad",
  "battery",
  "mesh",
  "devices",
  "stability",
  "cost",
  "installation",
  "offline",
  "assistants",
  "security",
  "bestFor",
] as const;

const FAQ_KEYS = ["1", "2", "3", "4"] as const;

interface WirelessVsZigbeeContentProps {
  compact?: boolean;
}

export async function WirelessVsZigbeeContent({
  compact = false,
}: WirelessVsZigbeeContentProps) {
  const t = await getTranslations("protocol");
  const settings = await getSiteSettings();
  const whatsappUrl = whatsappHref(t("askWhatsapp"), settings.whatsappNumber);
  const rows = compact ? ROW_KEYS.slice(0, 4) : ROW_KEYS;

  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
          {t("eyebrow")}
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-brand-deep sm:text-4xl">
          {t("title")}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {t("description")}
        </p>
        {!compact && (
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {t("intro")}
          </p>
        )}
      </header>

      {!compact && <ProtocolSelector />}

      <section>
        <h3 className="font-display text-xl font-semibold text-brand-deep">
          {t("tableTitle")}
        </h3>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-border/70 bg-white/80 shadow-soft">
          <table className="w-full min-w-[36rem] border-collapse text-start">
            <thead>
              <tr className="bg-brand-50/70">
                <th
                  scope="col"
                  className="w-40 border-b border-border/70 p-4 text-start text-xs font-semibold text-muted-foreground"
                >
                  {t("tableFeature")}
                </th>
                <th
                  scope="col"
                  className="border-b border-border/70 p-4 text-start text-sm font-semibold text-brand-deep"
                >
                  <span className="inline-flex items-center gap-2">
                    <Wifi className="size-4 text-brand-600" />
                    Wi-Fi
                  </span>
                </th>
                <th
                  scope="col"
                  className="border-b border-border/70 p-4 text-start text-sm font-semibold text-brand-deep"
                >
                  <span className="inline-flex items-center gap-2">
                    <Radio className="size-4 text-brand-600" />
                    Zigbee
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((key) => (
                <tr key={key} className="border-t border-border/60 align-top">
                  <th
                    scope="row"
                    className="p-4 text-start text-xs font-semibold text-muted-foreground"
                  >
                    {t(`rows.${key}.label`)}
                  </th>
                  <td className="p-4 text-xs leading-relaxed text-foreground">
                    {t(`rows.${key}.wifi`)}
                  </td>
                  <td className="p-4 text-xs leading-relaxed text-foreground">
                    {t(`rows.${key}.zigbee`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {!compact && (
        <>
          <section className="grid gap-4 md:grid-cols-2">
            {(
              [
                { key: "whenWifi", Icon: Wifi },
                { key: "whenZigbee", Icon: Radio },
              ] as const
            ).map(({ key, Icon }) => (
              <div
                key={key}
                className="rounded-2xl border border-brand-200/70 bg-white/70 p-5 shadow-soft"
              >
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-brand-deep">
                  <Icon className="size-5 text-brand-600" />
                  {t(`${key}.title`)}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {["point1", "point2", "point3"].map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-brand-600" />
                      {t(`${key}.${point}`)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section>
            <h3 className="font-display text-xl font-semibold text-brand-deep">
              {t("faq.title")}
            </h3>
            <div className="mt-4 space-y-3">
              {FAQ_KEYS.map((key) => (
                <details
                  key={key}
                  className="group rounded-2xl border border-border/70 bg-white/70 p-4 shadow-soft"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-brand-deep [&::-webkit-details-marker]:hidden">
                    {t(`faq.q${key}`)}
                    <Plus className="size-4 shrink-0 text-brand-600 transition-transform duration-200 group-open:rotate-45" />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {t(`faq.a${key}`)}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </>
      )}

      <section
        className={cn(
          "rounded-3xl border border-brand-200/70 bg-brand-50/60 p-6 text-center",
          compact && "p-5",
        )}
      >
        <p className="font-display text-lg font-semibold text-brand-deep">
          {t("ctaTitle")}
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground">{t("ctaText")}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Button asChild className="rounded-full">
            <Link href="/shop?tag=wifi">{t("shopWifi")}</Link>
          </Button>
          <Button asChild className="rounded-full">
            <Link href="/shop?tag=zigbee">{t("shopZigbee")}</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" />
              {t("askWhatsapp")}
            </a>
          </Button>
        </div>
      </section>
    </div>
  );
}
