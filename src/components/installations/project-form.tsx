"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { whatsappHref } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const EGYPT_MOBILE = /^01[0125]\d{8}$/;

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="space-y-1.5">
      <span className="block text-xs font-medium text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

export function ProjectForm() {
  const t = useTranslations("installations");
  const locale = useLocale();
  const settings = useSiteSettings();

  const [propertyType, setPropertyType] = useState<"apartment" | "villa">(
    "apartment",
  );
  const [floors, setFloors] = useState(1);
  const [rooms, setRooms] = useState(3);
  const [switches, setSwitches] = useState(10);
  const [cameras, setCameras] = useState(2);
  const [sensors, setSensors] = useState(4);
  const [displays, setDisplays] = useState(1);
  const [switchProtocol, setSwitchProtocol] = useState<"wifi" | "zigbee">(
    "wifi",
  );
  const [switchMounting, setSwitchMounting] = useState<"flat" | "concealed">(
    "flat",
  );
  const [switchGangs, setSwitchGangs] = useState(2);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError(t("validationName"));
      return;
    }
    if (!EGYPT_MOBILE.test(phone.trim())) {
      setError(t("validationPhone"));
      return;
    }

    const propertyLabel =
      propertyType === "villa" ? t("villa") : t("apartment");
    const protocolLabel =
      switchProtocol === "zigbee" ? t("protocolZigbee") : t("protocolWifi");
    const mountingLabel =
      switchMounting === "concealed"
        ? t("mountingConcealed")
        : t("mountingFlat");
    const lines =
      locale === "ar"
        ? [
            "طلب تركيب جديد — سمارتي",
            `نوع المكان: ${propertyLabel}${propertyType === "villa" ? ` (${floors} أدوار)` : ""}`,
            `عدد الغرف: ${rooms}`,
            `المفاتيح: ${switches}`,
            `الكاميرات: ${cameras}`,
            `الحساسات: ${sensors}`,
            `الشاشات: ${displays}`,
            `بروتوكول المفاتيح: ${protocolLabel}`,
            `شكل المفتاح: ${mountingLabel}`,
            `عدد الخطوط: ${switchGangs}`,
            `الاسم: ${name.trim()}`,
            `الموبايل: ${phone.trim()}`,
            `العنوان: ${address.trim() || "—"}`,
            `ملاحظات: ${notes.trim() || "—"}`,
          ]
        : [
            "New installation request — Smarty",
            `Property: ${propertyLabel}${propertyType === "villa" ? ` (${floors} floors)` : ""}`,
            `Rooms: ${rooms}`,
            `Switches: ${switches}`,
            `Cameras: ${cameras}`,
            `Sensors: ${sensors}`,
            `Displays: ${displays}`,
            `Switch protocol: ${protocolLabel}`,
            `Switch style: ${mountingLabel}`,
            `Gangs: ${switchGangs}`,
            `Name: ${name.trim()}`,
            `Mobile: ${phone.trim()}`,
            `Address: ${address.trim() || "—"}`,
            `Notes: ${notes.trim() || "—"}`,
          ];

    window.open(
      whatsappHref(lines.join("\n"), settings.whatsappNumber),
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-border/70 bg-white p-5 shadow-soft sm:p-7"
    >
      <h2 className="font-display text-2xl font-semibold text-brand-deep">
        {t("formTitle")}
      </h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {t("formDescription")}
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <span className="block text-xs font-medium text-muted-foreground">
            {t("propertyType")}
          </span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["apartment", "villa"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setPropertyType(type)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                  propertyType === type
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-border/70 bg-white text-muted-foreground hover:border-brand-300",
                )}
              >
                {t(type)}
              </button>
            ))}
          </div>
        </div>

        {propertyType === "villa" && (
          <Field label={t("floors")}>
            <Input
              type="number"
              min={1}
              max={10}
              value={floors}
              onChange={(event) => setFloors(Number(event.target.value))}
            />
          </Field>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("rooms")}>
            <Input
              type="number"
              min={1}
              max={40}
              value={rooms}
              onChange={(event) => setRooms(Number(event.target.value))}
            />
          </Field>
          <Field label={t("switches")}>
            <Input
              type="number"
              min={0}
              max={200}
              value={switches}
              onChange={(event) => setSwitches(Number(event.target.value))}
            />
          </Field>
          <Field label={t("cameras")}>
            <Input
              type="number"
              min={0}
              max={100}
              value={cameras}
              onChange={(event) => setCameras(Number(event.target.value))}
            />
          </Field>
          <Field label={t("sensors")}>
            <Input
              type="number"
              min={0}
              max={200}
              value={sensors}
              onChange={(event) => setSensors(Number(event.target.value))}
            />
          </Field>
          <Field label={t("displays")}>
            <Input
              type="number"
              min={0}
              max={50}
              value={displays}
              onChange={(event) => setDisplays(Number(event.target.value))}
            />
          </Field>
        </div>

        <div className="rounded-2xl border border-border/60 bg-white/50 p-4">
          <p className="text-xs font-semibold text-brand-deep">
            {t("switchConfig")}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {t("switchConfigHint")}
          </p>

          <div className="mt-3 space-y-3">
            <div>
              <span className="block text-[11px] font-medium text-muted-foreground">
                {t("switchProtocol")}
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(["wifi", "zigbee"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setSwitchProtocol(value)}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                      switchProtocol === value
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "border-border/70 bg-white text-muted-foreground hover:border-brand-300",
                    )}
                  >
                    {value === "wifi" ? t("protocolWifi") : t("protocolZigbee")}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-medium text-muted-foreground">
                {t("switchMounting")}
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(["flat", "concealed"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setSwitchMounting(value)}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                      switchMounting === value
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "border-border/70 bg-white text-muted-foreground hover:border-brand-300",
                    )}
                  >
                    {value === "flat"
                      ? t("mountingFlat")
                      : t("mountingConcealed")}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-medium text-muted-foreground">
                {t("switchGangs")}
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 6].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setSwitchGangs(value)}
                    className={cn(
                      "min-w-10 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                      switchGangs === value
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "border-border/70 bg-white text-muted-foreground hover:border-brand-300",
                    )}
                  >
                    {t("gangsOption", { count: value })}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("name")}>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t("namePlaceholder")}
              autoComplete="name"
            />
          </Field>
          <Field label={t("phone")}>
            <Input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder={t("phonePlaceholder")}
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
            />
          </Field>
        </div>

        <Field label={t("address")}>
          <Input
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder={t("addressPlaceholder")}
            autoComplete="street-address"
          />
        </Field>

        <Field label={t("notes")}>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={t("notesPlaceholder")}
            rows={3}
            className="w-full rounded-xl border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </Field>

        {error && (
          <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full gap-2">
          <Send className="size-4" />
          {t("submit")}
        </Button>
        <p className="text-center text-[11px] text-muted-foreground">
          {t("whatsappNote")}
        </p>
      </div>
    </form>
  );
}
