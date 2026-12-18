"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Check,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { slugify } from "@/lib/arabic";
import { uploadToCloudinary } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import type {
  Brand,
  Category,
  FirestoreTimestamp,
  ImageAsset,
  LocalizedText,
  Tag,
} from "@/types/models";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type TabKey = "categories" | "brands" | "tags";

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "categories", label: "الأقسام" },
  { key: "brands", label: "البراندات" },
  { key: "tags", label: "التاجات" },
];

function lt(ar = "", en = ""): LocalizedText {
  return { ar, en };
}

function nowStamp(): FirestoreTimestamp {
  return { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 };
}

function uniqueId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function NameInputs({
  value,
  onChange,
}: {
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Input
        value={value.ar}
        onChange={(event) => onChange({ ...value, ar: event.target.value })}
        placeholder="عربي"
      />
      <Input
        value={value.en}
        onChange={(event) => onChange({ ...value, en: event.target.value })}
        placeholder="English"
      />
    </div>
  );
}

export function TaxonomyManager() {
  const [tab, setTab] = useState<TabKey>("categories");
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/taxonomy", { cache: "no-store" });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || "Load failed");
        setCategories(data.categories as Category[]);
        setBrands(data.brands as Brand[]);
        setTags(data.tags as Tag[]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Load failed");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  function reset() {
    setSuccess(null);
    setError(null);
  }

  function addCategory() {
    reset();
    setCategories((current) => [
      ...current,
      {
        id: uniqueId("cat"),
        slug: "",
        name: lt(),
        description: lt(),
        image: null,
        icon: null,
        parentId: null,
        order: current.length,
        active: true,
        seo: { title: lt(), description: lt(), ogImage: null },
        createdAt: nowStamp(),
        updatedAt: nowStamp(),
      },
    ]);
  }

  function addBrand() {
    reset();
    setBrands((current) => [
      ...current,
      {
        id: uniqueId("brand"),
        slug: "",
        name: lt(),
        description: lt(),
        logo: null,
        website: "",
        order: current.length,
        active: true,
        seo: { title: lt(), description: lt(), ogImage: null },
        createdAt: nowStamp(),
        updatedAt: nowStamp(),
      },
    ]);
  }

  function addTag() {
    reset();
    setTags((current) => [
      ...current,
      {
        id: uniqueId("tag"),
        slug: "",
        name: lt(),
        type: "general",
        order: current.length,
        active: true,
        createdAt: nowStamp(),
        updatedAt: nowStamp(),
      },
    ]);
  }

  async function uploadBrandLogo(brand: Brand, file: File | null) {
    if (!file) return;
    setUploadingId(brand.id);
    setError(null);
    try {
      const image = await uploadToCloudinary(file, "brands");
      const asset: ImageAsset = {
        url: image.url,
        publicId: image.publicId,
        alt: lt(brand.name.ar || "شعار", brand.name.en || "Logo"),
        width: image.width,
        height: image.height,
      };
      setBrands((current) =>
        current.map((item) => (item.id === brand.id ? { ...item, logo: asset } : item)),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploadingId(null);
    }
  }

  async function save() {
    setSaving(true);
    reset();
    const stamp = nowStamp();
    try {
      const pair = (ar: string, en: string) => {
        const a = ar.trim();
        const e = en.trim();
        return { ar: a || e, en: e || a };
      };
      const payload = {
        categories: categories.map((item, index) => {
          const name = pair(item.name.ar, item.name.en);
          const description = pair(
            item.description.ar || name.ar,
            item.description.en || name.en,
          );
          return {
            ...item,
            name,
            description,
            slug: item.slug || slugify(name.en || name.ar) || item.id,
            seo: {
              ...item.seo,
              title: pair(item.seo.title.ar || name.ar, item.seo.title.en || name.en),
              description: pair(
                item.seo.description.ar || description.ar,
                item.seo.description.en || description.en,
              ),
            },
            order: index,
            updatedAt: stamp,
          };
        }),
        brands: brands.map((item, index) => {
          const name = pair(item.name.ar, item.name.en);
          const description = pair(
            item.description.ar || name.ar,
            item.description.en || name.en,
          );
          return {
            ...item,
            name,
            description,
            slug: item.slug || slugify(name.en || name.ar) || item.id,
            seo: {
              ...item.seo,
              title: pair(item.seo.title.ar || name.ar, item.seo.title.en || name.en),
              description: pair(
                item.seo.description.ar || description.ar,
                item.seo.description.en || description.en,
              ),
            },
            order: index,
            updatedAt: stamp,
          };
        }),
        tags: tags.map((item, index) => ({
          ...item,
          name: pair(item.name.ar, item.name.en),
          slug: item.slug || slugify(item.name.en || item.name.ar) || item.id,
          order: index,
          updatedAt: stamp,
        })),
      };
      const res = await fetch("/api/admin/taxonomy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Save failed");
      setCategories(data.categories as Category[]);
      setBrands(data.brands as Brand[]);
      setTags(data.tags as Tag[]);
      setSuccess("تم حفظ التصنيفات.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const counts = useMemo(
    () => ({ categories: categories.length, brands: brands.length, tags: tags.length }),
    [categories, brands, tags],
  );

  if (loading) {
    return (
      <div className="mt-6 grid place-items-center rounded-2xl border border-border/70 bg-white py-16 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors",
                tab === item.key
                  ? "bg-foreground text-white"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {item.label}
              <span className="ms-1.5 text-[11px] opacity-70">{counts[item.key]}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              tab === "categories"
                ? addCategory()
                : tab === "brands"
                  ? addBrand()
                  : addTag()
            }
          >
            <Plus className="size-4" /> إضافة
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            حفظ
          </Button>
        </div>
      </div>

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

      {tab === "categories" && (
        <div className="space-y-3">
          {categories.length === 0 && <Empty text="لا توجد أقسام بعد." />}
          {categories.map((category) => (
            <div
              key={category.id}
              className="rounded-2xl border border-border/70 bg-white p-4 shadow-soft"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                  {category.id}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => {
                    reset();
                    setCategories((current) =>
                      current.filter((item) => item.id !== category.id),
                    );
                  }}
                >
                  <Trash2 className="size-3.5" /> حذف
                </Button>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr]">
                <NameInputs
                  value={category.name}
                  onChange={(name) => {
                    reset();
                    setCategories((current) =>
                      current.map((item) =>
                        item.id === category.id ? { ...item, name } : item,
                      ),
                    );
                  }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={category.slug}
                    onChange={(event) => {
                      reset();
                      setCategories((current) =>
                        current.map((item) =>
                          item.id === category.id
                            ? { ...item, slug: event.target.value }
                            : item,
                        ),
                      );
                    }}
                    placeholder="slug"
                    dir="ltr"
                  />
                  <Input
                    value={category.icon ?? ""}
                    onChange={(event) => {
                      reset();
                      setCategories((current) =>
                        current.map((item) =>
                          item.id === category.id
                            ? { ...item, icon: event.target.value || null }
                            : item,
                        ),
                      );
                    }}
                    placeholder="icon"
                    dir="ltr"
                  />
                </div>
              </div>
              <div className="mt-2 flex items-center gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={category.active}
                    onChange={(event) => {
                      reset();
                      setCategories((current) =>
                        current.map((item) =>
                          item.id === category.id
                            ? { ...item, active: event.target.checked }
                            : item,
                        ),
                      );
                    }}
                    className="size-4 accent-[#0071e3]"
                  />
                  نشط
                </label>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    reset();
                    setCategories((current) =>
                      current.map((item) =>
                        item.id === category.id
                          ? {
                              ...item,
                              slug: item.slug || slugify(item.name.en || item.name.ar),
                            }
                          : item,
                      ),
                    );
                  }}
                >
                  توليد Slug
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "brands" && (
        <div className="space-y-3">
          {brands.length === 0 && <Empty text="لا توجد براندات بعد." />}
          {brands.map((brand) => (
            <div
              key={brand.id}
              className="rounded-2xl border border-border/70 bg-white p-4 shadow-soft"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="relative size-12 overflow-hidden rounded-xl border border-border/70 bg-muted">
                    {brand.logo?.url ? (
                      <Image
                        src={brand.logo.url}
                        alt={brand.name.ar || brand.name.en}
                        fill
                        sizes="48px"
                        className="object-contain"
                      />
                    ) : null}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {brand.id}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium">
                    {uploadingId === brand.id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    لوجو
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event) =>
                        void uploadBrandLogo(brand, event.target.files?.[0] ?? null)
                      }
                    />
                  </label>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    onClick={() => {
                      reset();
                      setBrands((current) =>
                        current.filter((item) => item.id !== brand.id),
                      );
                    }}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr]">
                <NameInputs
                  value={brand.name}
                  onChange={(name) => {
                    reset();
                    setBrands((current) =>
                      current.map((item) =>
                        item.id === brand.id ? { ...item, name } : item,
                      ),
                    );
                  }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={brand.slug}
                    onChange={(event) => {
                      reset();
                      setBrands((current) =>
                        current.map((item) =>
                          item.id === brand.id
                            ? { ...item, slug: event.target.value }
                            : item,
                        ),
                      );
                    }}
                    placeholder="slug"
                    dir="ltr"
                  />
                  <Input
                    value={brand.website}
                    onChange={(event) => {
                      reset();
                      setBrands((current) =>
                        current.map((item) =>
                          item.id === brand.id
                            ? { ...item, website: event.target.value }
                            : item,
                        ),
                      );
                    }}
                    placeholder="https://"
                    dir="ltr"
                  />
                </div>
              </div>
              <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={brand.active}
                  onChange={(event) => {
                    reset();
                    setBrands((current) =>
                      current.map((item) =>
                        item.id === brand.id
                          ? { ...item, active: event.target.checked }
                          : item,
                      ),
                    );
                  }}
                  className="size-4 accent-[#0071e3]"
                />
                نشط
              </label>
            </div>
          ))}
        </div>
      )}

      {tab === "tags" && (
        <div className="space-y-3">
          {tags.length === 0 && <Empty text="لا توجد تاجات بعد." />}
          {tags.map((tag) => (
            <div
              key={tag.id}
              className="rounded-2xl border border-border/70 bg-white p-4 shadow-soft"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                  {tag.id}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => {
                    reset();
                    setTags((current) => current.filter((item) => item.id !== tag.id));
                  }}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr]">
                <NameInputs
                  value={tag.name}
                  onChange={(name) => {
                    reset();
                    setTags((current) =>
                      current.map((item) =>
                        item.id === tag.id ? { ...item, name } : item,
                      ),
                    );
                  }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={tag.slug}
                    onChange={(event) => {
                      reset();
                      setTags((current) =>
                        current.map((item) =>
                          item.id === tag.id
                            ? { ...item, slug: event.target.value }
                            : item,
                        ),
                      );
                    }}
                    placeholder="slug"
                    dir="ltr"
                  />
                  <select
                    value={tag.type}
                    onChange={(event) => {
                      reset();
                      setTags((current) =>
                        current.map((item) =>
                          item.id === tag.id
                            ? {
                                ...item,
                                type: event.target.value as "protocol" | "general",
                              }
                            : item,
                        ),
                      );
                    }}
                    className="h-10 w-full rounded-md border border-input bg-white px-2 text-sm"
                  >
                    <option value="general">عام</option>
                    <option value="protocol">بروتوكول</option>
                  </select>
                </div>
              </div>
              <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={tag.active}
                  onChange={(event) => {
                    reset();
                    setTags((current) =>
                      current.map((item) =>
                        item.id === tag.id
                          ? { ...item, active: event.target.checked }
                          : item,
                      ),
                    );
                  }}
                  className="size-4 accent-[#0071e3]"
                />
                نشط
              </label>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-border bg-white p-8 text-center text-sm text-muted-foreground">
      {text}
    </p>
  );
}
