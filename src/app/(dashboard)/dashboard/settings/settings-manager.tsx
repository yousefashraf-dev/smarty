"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Check,
  Loader2,
  Save,
  Upload,
  Trash2,
} from "lucide-react";
import { uploadToCloudinary } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import type { SiteSettingsInput } from "@/schemas/settings";
import type { ImageAsset, LocalizedText } from "@/types/models";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function lt(ar = "", en = ""): LocalizedText {
  return { ar, en };
}

function LocalizedInput({
  label,
  value,
  onChange,
  textarea = false,
  hint,
}: {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  textarea?: boolean;
  hint?: string;
}) {
  const Control = textarea ? "textarea" : Input;
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="relative">
          <span className="pointer-events-none absolute end-2 top-2 text-[10px] font-semibold text-muted-foreground">
            AR
          </span>
          <Control
            value={value.ar}
            onChange={(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              onChange({ ...value, ar: event.target.value })
            }
            placeholder="عربي"
            className={cn(textarea && "min-h-20 pt-6", "pe-8")}
          />
        </div>
        <div className="relative">
          <span className="pointer-events-none absolute end-2 top-2 text-[10px] font-semibold text-muted-foreground">
            EN
          </span>
          <Control
            value={value.en}
            onChange={(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              onChange({ ...value, en: event.target.value })
            }
            placeholder="English"
            className={cn(textarea && "min-h-20 pt-6", "pe-8")}
          />
        </div>
      </div>
    </div>
  );
}

function Card({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-soft">
      <h2 className="font-semibold text-brand-deep">{title}</h2>
      {desc && <p className="mt-1 text-xs text-muted-foreground">{desc}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function SettingsManager() {
  const [settings, setSettings] = useState<SiteSettingsInput | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/settings", { cache: "no-store" });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || "Load failed");
        setSettings(data.settings as SiteSettingsInput);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Load failed");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  function update(patch: Partial<SiteSettingsInput>) {
    setSettings((current) => (current ? { ...current, ...patch } : current));
    setSuccess(null);
  }

  async function uploadLogo(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const image = await uploadToCloudinary(file, "brands");
      const asset: ImageAsset = {
        url: image.url,
        publicId: image.publicId,
        alt: lt("شعار سمارتي", "Smarty logo"),
        width: image.width,
        height: image.height,
      };
      update({ logo: asset });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!settings) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Save failed");
      setSettings(data.settings as SiteSettingsInput);
      setSuccess("تم حفظ الإعدادات.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="mt-6 grid place-items-center rounded-2xl border border-border/70 bg-white py-16 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  if (!settings) {
    return (
      <p className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
        {error ?? "تعذر تحميل الإعدادات."}
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-5">
      {error && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {success && (
        <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          <Check className="size-4" /> {success}
        </p>
      )}

      <Card title="هوية المتجر" desc="الاسم والوصف اللي يظهر في الموقع والـ SEO.">
        <LocalizedInput
          label="اسم المتجر"
          value={settings.storeName}
          onChange={(storeName) => update({ storeName })}
        />
        <LocalizedInput
          label="الشعار النصي (Tagline)"
          value={settings.tagline}
          onChange={(tagline) => update({ tagline })}
        />
        <LocalizedInput
          label="وصف المتجر"
          value={settings.description}
          onChange={(description) => update({ description })}
          textarea
        />
        <div className="space-y-1.5">
          <Label>الشعار (Logo)</Label>
          <div className="flex flex-wrap items-center gap-3">
            {settings.logo ? (
              <div className="relative size-16 overflow-hidden rounded-xl border border-border/70 bg-muted">
                <Image
                  src={settings.logo.url}
                  alt={settings.logo.alt.ar || settings.logo.alt.en}
                  fill
                  sizes="64px"
                  className="object-contain"
                />
              </div>
            ) : (
              <div className="grid size-16 place-items-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
                لا يوجد
              </div>
            )}
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium">
              {uploading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Upload className="size-3.5" />
              )}
              رفع شعار
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => void uploadLogo(event.target.files?.[0] ?? null)}
              />
            </label>
            {settings.logo && (
              <Button
                size="sm"
                variant="ghost"
                className="text-destructive"
                onClick={() => update({ logo: null })}
              >
                <Trash2 className="size-3.5" /> إزالة
              </Button>
            )}
          </div>
        </div>
      </Card>

      <Card
        title="التواصل والواتساب"
        desc="رقم الواتساب بصيغة دولية بدون + أو مسافات (مثال: 201285857090)."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>رقم الواتساب</Label>
            <Input
              value={settings.whatsappNumber}
              onChange={(event) =>
                update({ whatsappNumber: event.target.value.replace(/[^\d]/g, "") })
              }
              placeholder="201285857090"
              dir="ltr"
            />
          </div>
          <div className="space-y-1.5">
            <Label>رقم الهاتف للعرض</Label>
            <Input
              value={settings.phone}
              onChange={(event) => update({ phone: event.target.value })}
              placeholder="+20 12 85857090"
              dir="ltr"
            />
          </div>
          <div className="space-y-1.5">
            <Label>البريد الإلكتروني</Label>
            <Input
              value={settings.email}
              onChange={(event) => update({ email: event.target.value })}
              placeholder="hello@smarty.eg"
              dir="ltr"
            />
          </div>
          <div className="space-y-1.5">
            <Label>العملة</Label>
            <Input
              value={settings.currencyCode}
              onChange={(event) => update({ currencyCode: event.target.value.toUpperCase() })}
              placeholder="EGP"
              dir="ltr"
            />
          </div>
        </div>
        <LocalizedInput
          label="العنوان"
          value={settings.address}
          onChange={(address) => update({ address })}
        />
        <LocalizedInput
          label="مواعيد العمل"
          value={settings.hours}
          onChange={(hours) => update({ hours })}
        />
        <LocalizedInput
          label="سطر الفوتر"
          value={settings.footerText}
          onChange={(footerText) => update({ footerText })}
        />
      </Card>

      <Card
        title="روابط السوشيال ميديا"
        desc="اتركها فارغة لحد ما تجهز الصفحات. الأيقونات تظهر تلقائيًا بعد إضافة الرابط."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["facebook", "Facebook"],
              ["instagram", "Instagram"],
              ["tiktok", "TikTok"],
              ["youtube", "YouTube"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="space-y-1.5">
              <Label>{label}</Label>
              <Input
                value={settings.social[key]}
                onChange={(event) =>
                  update({ social: { ...settings.social, [key]: event.target.value } })
                }
                placeholder={`https://${key}.com/...`}
                dir="ltr"
              />
            </div>
          ))}
        </div>
      </Card>

      <Card title="التوصيل" desc="طريقة حساب مصاريف التوصيل على مستوى المتجر.">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>الطريقة</Label>
            <select
              value={settings.delivery.mode}
              onChange={(event) =>
                update({
                  delivery: {
                    ...settings.delivery,
                    mode: event.target.value as SiteSettingsInput["delivery"]["mode"],
                  },
                })
              }
              className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
            >
              <option value="whatsapp">تأكيد عبر واتساب</option>
              <option value="flat">مبلغ ثابت</option>
              <option value="freeThreshold">مجاني بعد حد معين</option>
              <option value="byGovernorate">حسب المحافظة</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>المبلغ الثابت</Label>
            <Input
              type="number"
              min={0}
              value={settings.delivery.flatFee}
              onChange={(event) =>
                update({
                  delivery: { ...settings.delivery, flatFee: Number(event.target.value) },
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>حد التوصيل المجاني</Label>
            <Input
              type="number"
              min={0}
              value={settings.delivery.freeThreshold ?? ""}
              onChange={(event) =>
                update({
                  delivery: {
                    ...settings.delivery,
                    freeThreshold:
                      event.target.value === "" ? null : Number(event.target.value),
                  },
                })
              }
            />
          </div>
        </div>
        <LocalizedInput
          label="ملاحظة التوصيل"
          value={settings.delivery.note}
          onChange={(note) => update({ delivery: { ...settings.delivery, note } })}
        />
      </Card>

      <Card title="SEO" desc="عنوان ووصف الموقع في محركات البحث.">
        <LocalizedInput
          label="SEO Title"
          value={settings.seo.title}
          onChange={(title) => update({ seo: { ...settings.seo, title } })}
        />
        <LocalizedInput
          label="SEO Description"
          value={settings.seo.description}
          onChange={(description) => update({ seo: { ...settings.seo, description } })}
          textarea
        />
      </Card>

      <div className="sticky bottom-4 flex justify-end">
        <Button onClick={save} disabled={saving || uploading} size="lg">
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          حفظ الإعدادات
        </Button>
      </div>
    </div>
  );
}
