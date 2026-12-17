"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import imageCompression from "browser-image-compression";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { Banner } from "@/types/models";

type BannerDraft = Omit<Banner, "id" | "createdAt" | "updatedAt"> & {
  id?: string;
};

function LocalizedField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: { ar: string; en: string };
  onChange: (next: { ar: string; en: string }) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
        <Input
          dir="rtl"
          value={value.ar}
          placeholder={placeholder ? `${placeholder} (عربي)` : "عربي"}
          onChange={(event) => onChange({ ...value, ar: event.target.value })}
        />
        <Input
          dir="ltr"
          value={value.en}
          placeholder={placeholder ? `${placeholder} (English)` : "English"}
          onChange={(event) => onChange({ ...value, en: event.target.value })}
        />
      </div>
    </div>
  );
}

function emptyDraft(order = 0): BannerDraft {
  return {
    type: "hero",
    eyebrow: { ar: "", en: "" },
    title: { ar: "", en: "" },
    subtitle: { ar: "", en: "" },
    image: null,
    ctaLabel: { ar: "", en: "" },
    ctaHref: "/shop",
    order,
    active: true,
  };
}

async function uploadToCloudinary(file: File) {
  let toUpload = file;
  try {
    toUpload = await imageCompression(file, {
      maxSizeMB: 2,
      maxWidthOrHeight: 2000,
      initialQuality: 0.85,
      useWebWorker: false,
    });
  } catch {
    toUpload = file;
  }

  const sigRes = await fetch("/api/admin/upload-signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder: "banners" }),
  });
  const sig = await sigRes.json();
  if (!sig.ok) throw new Error(sig.error || "Signature failed");

  const fd = new FormData();
  fd.append("file", toUpload, file.name || "banner.webp");
  fd.append("api_key", sig.apiKey);
  fd.append("timestamp", String(sig.timestamp));
  fd.append("signature", sig.signature);
  fd.append("folder", sig.folder);
  fd.append("allowed_formats", sig.allowedFormats);

  const up = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
    { method: "POST", body: fd },
  );
  const data = await up.json();
  if (!up.ok) throw new Error(data.error?.message || "Upload failed");

  return {
    url: data.secure_url as string,
    publicId: data.public_id as string,
    width: data.width as number,
    height: data.height as number,
  };
}

export function BannersManager() {
  const [items, setItems] = useState<Banner[]>([]);
  const [draft, setDraft] = useState<BannerDraft>(() => emptyDraft());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/banners", { cache: "no-store" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Load failed");
      setItems(data.items as Banner[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const img = await uploadToCloudinary(file);
      setDraft((d) => ({
        ...d,
        image: {
          url: img.url,
          publicId: img.publicId,
          alt: {
            ar: d.title.ar || (d.type === "hero" ? "بانر رئيسي" : "عرض خاص"),
            en: d.title.en || (d.type === "hero" ? "Hero banner" : "Promotion"),
          },
          width: img.width,
          height: img.height,
        },
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const { id, ...payload } = draft;
      const res = await fetch(
        id ? `/api/admin/banners/${id}` : "/api/admin/banners",
        {
          method: id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Save failed");
      setDraft(emptyDraft(items.length + (id ? 0 : 1)));
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(banner: Banner) {
    setError(null);
    setDraft({ ...banner });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function startNew() {
    setError(null);
    setDraft(emptyDraft(items.length));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function toggle(banner: Banner) {
    setBusyId(banner.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/banners/${banner.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !banner.active }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Update failed");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(banner: Banner) {
    if (!window.confirm("حذف البانر وصورته من Cloudinary؟")) return;
    setBusyId(banner.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/banners/${banner.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Delete failed");
      if (draft.id === banner.id) setDraft(emptyDraft(items.length - 1));
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusyId(null);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const ordered = [...items].sort((a, b) => a.order - b.order);
    const target = index + direction;
    if (target < 0 || target >= ordered.length) return;
    const [moved] = ordered.splice(index, 1);
    if (!moved) return;
    ordered.splice(target, 0, moved);

    setBusyId(moved.id);
    setError(null);
    try {
      await Promise.all(
        ordered.map((banner, order) =>
          fetch(`/api/admin/banners/${banner.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ order }),
          }),
        ),
      );
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Reorder failed");
    } finally {
      setBusyId(null);
    }
  }

  const orderedItems = [...items].sort((a, b) => a.order - b.order);

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div
        ref={formRef}
        className="h-fit rounded-2xl border border-border/70 bg-white p-5 shadow-soft"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold text-brand-deep">
            {draft.id ? "تعديل بانر" : "إضافة بانر / سلايد"}
          </h2>
          {draft.id && (
            <Button variant="ghost" size="sm" onClick={startNew}>
              جديد
            </Button>
          )}
        </div>

        <div className="mt-4 grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>النوع</Label>
              <select
                value={draft.type}
                onChange={(e) =>
                  setDraft({ ...draft, type: e.target.value as Banner["type"] })
                }
                className="mt-1.5 h-10 w-full rounded-full border border-border bg-white px-4 text-sm text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <option value="hero">هيرو (16:7)</option>
                <option value="promo">برومو (4:3)</option>
              </select>
            </div>
            <div>
              <Label>الترتيب</Label>
              <Input
                type="number"
                min={0}
                value={draft.order}
                onChange={(e) =>
                  setDraft({ ...draft, order: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div>
            <Label>الرابط</Label>
            <Input
              value={draft.ctaHref}
              placeholder="/shop"
              onChange={(e) => setDraft({ ...draft, ctaHref: e.target.value })}
            />
          </div>

          <LocalizedField
            label="النص الصغير (Eyebrow)"
            value={draft.eyebrow}
            onChange={(eyebrow) => setDraft({ ...draft, eyebrow })}
            placeholder="عروض"
          />
          <LocalizedField
            label="العنوان"
            value={draft.title}
            onChange={(title) => setDraft({ ...draft, title })}
            placeholder="منزل أذكى"
          />
          <LocalizedField
            label="الوصف"
            value={draft.subtitle}
            onChange={(subtitle) => setDraft({ ...draft, subtitle })}
            placeholder="تحكم كامل من مكان واحد"
          />
          <LocalizedField
            label="نص الزر"
            value={draft.ctaLabel}
            onChange={(ctaLabel) => setDraft({ ...draft, ctaLabel })}
            placeholder="تسوق الآن"
          />

          <div>
            <Label>الصورة (تُضغط قبل الرفع)</Label>
            <p className="mt-1 text-[11px] text-muted-foreground">
              المقاس المقترح:{" "}
              {draft.type === "hero" ? "1920×840 (16:7)" : "1200×900 (4:3)"}
            </p>
            <div className="mt-2 flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:bg-muted">
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
                {uploading ? "جارٍ الرفع..." : "اختيار صورة"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void onUpload(file);
                    e.target.value = "";
                  }}
                />
              </label>
              {draft.image?.url && (
                <span className="text-xs text-brand-700">تم الرفع ✓</span>
              )}
            </div>
            {draft.image?.url && (
              <div
                className={cn(
                  "relative mt-3 w-full overflow-hidden rounded-xl bg-muted",
                  draft.type === "hero" ? "aspect-[16/7]" : "aspect-[4/3]",
                )}
              >
                <Image
                  src={draft.image.url}
                  alt="Banner preview"
                  fill
                  className="object-cover"
                />
              </div>
            )}
            {draft.image?.url &&
              draft.image.width &&
              draft.image.height &&
              (() => {
                const target = draft.type === "hero" ? 16 / 7 : 4 / 3;
                const actual = draft.image.width / draft.image.height;
                const off = Math.abs(actual - target) / target > 0.15;
                if (!off) return null;
                return (
                  <p className="mt-2 text-[11px] font-medium text-amber-700">
                    أبعاد الصورة ({draft.image.width}×{draft.image.height})
                    بعيدة عن المقاس المقترح — الأطراف هتتقص.
                  </p>
                );
              })()}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-brand-deep">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
              className="size-4 accent-brand-600"
            />
            مفعّل (ظاهر في المتجر)
          </label>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            onClick={() => void save()}
            disabled={saving || uploading || !draft.image}
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : draft.id ? (
              <Check className="size-4" />
            ) : (
              <Plus className="size-4" />
            )}
            {saving ? "جارٍ الحفظ..." : draft.id ? "حفظ التعديلات" : "حفظ البانر"}
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold text-brand-deep">البانرات الحالية</h2>
          <span className="text-xs text-muted-foreground">
            {orderedItems.length} بانر
          </span>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-muted-foreground">جارٍ التحميل...</p>
        ) : (
          <div className="mt-4 space-y-3">
            {orderedItems.length === 0 && (
              <p className="text-sm text-muted-foreground">
                لا يوجد بانرات بعد. أضف أول سلايد.
              </p>
            )}
            {orderedItems.map((banner, index) => (
              <div
                key={banner.id}
                className="flex items-center gap-3 rounded-xl border border-border/60 p-2"
              >
                <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {banner.image?.url && (
                    <Image
                      src={banner.image.url}
                      alt=""
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {banner.title?.ar || banner.title?.en ||
                      (banner.type === "hero" ? "بانر رئيسي" : "عرض خاص")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {banner.type === "hero" ? "هيرو" : "برومو"} · order:{" "}
                    {banner.order} · {banner.active ? "مفعّل" : "مخفي"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => void move(index, -1)}
                    disabled={index === 0 || busyId === banner.id}
                    aria-label="Move up"
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => void move(index, 1)}
                    disabled={
                      index === orderedItems.length - 1 || busyId === banner.id
                    }
                    aria-label="Move down"
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => startEdit(banner)}
                    aria-label="Edit"
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => void toggle(banner)}
                    disabled={busyId === banner.id}
                    aria-label={banner.active ? "Disable" : "Enable"}
                  >
                    <Check
                      className={cn(
                        "size-4",
                        banner.active ? "text-brand-600" : "text-muted-foreground",
                      )}
                    />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => void remove(banner)}
                    disabled={busyId === banner.id}
                    aria-label="Delete"
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
