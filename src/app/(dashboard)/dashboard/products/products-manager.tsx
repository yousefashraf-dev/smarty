"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Check,
  Copy,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { slugify } from "@/lib/arabic";
import { uploadToCloudinary } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import type { ProductInput } from "@/schemas/product";
import type {
  Brand,
  Category,
  FirestoreTimestamp,
  LocalizedText,
  Product,
  ProductImage,
  Tag,
} from "@/types/models";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Draft = ProductInput & { id?: string };

type TabKey =
  | "basic"
  | "media"
  | "pricing"
  | "variants"
  | "options"
  | "content"
  | "seo";

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "basic", label: "الأساسي" },
  { key: "media", label: "الصور" },
  { key: "pricing", label: "السعر والمخزون" },
  { key: "variants", label: "المتغيرات" },
  { key: "options", label: "الخيارات" },
  { key: "content", label: "المحتوى" },
  { key: "seo", label: "SEO" },
];

function lt(ar = "", en = ""): LocalizedText {
  return { ar, en };
}

function dateValue(value: FirestoreTimestamp | null | undefined): string {
  if (!value) return "";
  return new Date(value.seconds * 1000).toISOString().slice(0, 16);
}

function stampFromDate(value: string): FirestoreTimestamp | null {
  if (!value) return null;
  const time = new Date(value).getTime();
  if (!Number.isFinite(time)) return null;
  return { seconds: Math.floor(time / 1000), nanoseconds: 0 };
}

function emptyDraft(taxonomy: {
  categories: Category[];
  brands: Brand[];
}): Draft {
  return {
    slug: "",
    name: lt(),
    shortDescription: lt(),
    description: lt(),
    categoryId: taxonomy.categories[0]?.id ?? "",
    brandId: taxonomy.brands[0]?.id ?? "",
    tagIds: [],
    images: [],
    hasVariants: false,
    variants: [],
    specs: [],
    optionGroups: [],
    highlights: [],
    applications: [],
    featureSections: [],
    howItWorks: lt(),
    installationTips: lt(),
    faqs: [],
    whatsInBox: lt("المنتج، دليل الاستخدام", "Product, user guide"),
    warranty: lt("ضمان سنة ضد عيوب الصناعة", "1-year manufacturing warranty"),
    baseSku: "",
    price: 0,
    discount: { type: "none", value: 0, startsAt: null, endsAt: null },
    currency: "EGP",
    stock: 0,
    lowStockThreshold: 3,
    trackInventory: true,
    active: true,
    featured: false,
    newArrival: true,
    seo: {
      title: lt(),
      description: lt(),
      ogImage: null,
    },
  };
}

function fromProduct(product: Product): Draft {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    shortDescription: product.shortDescription,
    description: product.description,
    categoryId: product.categoryId,
    brandId: product.brandId,
    tagIds: product.tagIds,
    images: product.images,
    hasVariants: product.hasVariants,
    variants: product.variants,
    specs: product.specs,
    optionGroups: product.optionGroups ?? [],
    highlights: product.highlights ?? [],
    applications: product.applications ?? [],
    featureSections: product.featureSections ?? [],
    howItWorks: product.howItWorks ?? lt(),
    installationTips: product.installationTips ?? lt(),
    faqs: product.faqs ?? [],
    whatsInBox: product.whatsInBox,
    warranty: product.warranty,
    baseSku: product.baseSku,
    price: product.price,
    discount: product.discount,
    currency: product.currency,
    stock: product.stock,
    lowStockThreshold: product.lowStockThreshold,
    trackInventory: product.trackInventory,
    active: product.active,
    featured: product.featured,
    newArrival: product.newArrival,
    seo: product.seo,
  };
}

function LocalizedInput({
  label,
  value,
  onChange,
  textarea = false,
  required = false,
}: {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  textarea?: boolean;
  required?: boolean;
}) {
  const Control = textarea ? "textarea" : Input;
  return (
    <div className="space-y-1.5">
      <Label>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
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
            className={cn(textarea && "min-h-24 pt-6", "pe-8")}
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
            className={cn(textarea && "min-h-24 pt-6", "pe-8")}
          />
        </div>
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 rounded border-border accent-[#0071e3]"
      />
      {label}
    </label>
  );
}

export function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [taxonomy, setTaxonomy] = useState<{
    categories: Category[];
    brands: Brand[];
    tags: Tag[];
  }>({ categories: [], brands: [], tags: [] });
  const [draft, setDraft] = useState<Draft>(() =>
    emptyDraft({ categories: [], brands: [] }),
  );
  const [tab, setTab] = useState<TabKey>("basic");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  async function load() {
    setLoading(true);
    try {
      const [productsRes, taxonomyRes] = await Promise.all([
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/admin/taxonomy", { cache: "no-store" }),
      ]);
      const productsData = await productsRes.json();
      const taxonomyData = await taxonomyRes.json();
      if (!productsData.ok) throw new Error(productsData.error || "Load failed");
      if (!taxonomyData.ok) throw new Error(taxonomyData.error || "Load failed");
      setProducts(productsData.items as Product[]);
      setTaxonomy({
        categories: taxonomyData.categories as Category[],
        brands: taxonomyData.brands as Brand[],
        tags: taxonomyData.tags as Tag[],
      });
      setDraft((current) => {
        if (current.id) return current;
        if (current.categoryId || current.brandId) return current;
        return emptyDraft({
          categories: taxonomyData.categories as Category[],
          brands: taxonomyData.brands as Brand[],
        });
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function update(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setSuccess(null);
  }

  function startNew() {
    setError(null);
    setSuccess(null);
    setDraft(emptyDraft(taxonomy));
    setTab("basic");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function startEdit(product: Product) {
    setError(null);
    setSuccess(null);
    setDraft(fromProduct(product));
    setTab("basic");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded: ProductImage[] = [];
      for (const file of Array.from(files)) {
        const image = await uploadToCloudinary(file, "products");
        uploaded.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: image.url,
          publicId: image.publicId,
          alt: {
            ar: draft.name.ar || "صورة منتج",
            en: draft.name.en || "Product image",
          },
          width: image.width,
          height: image.height,
          order: draft.images.length + uploaded.length,
          isPrimary: draft.images.length === 0 && uploaded.length === 0,
          variantId: null,
        });
      }
      update({ images: [...draft.images, ...uploaded] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const { id, ...payload } = draft;
      const res = await fetch(
        id ? `/api/admin/products/${id}` : "/api/admin/products",
        {
          method: id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Save failed");
      setSuccess(id ? "تم تحديث المنتج." : "تم إنشاء المنتج.");
      setDraft(fromProduct(data.product as Product));
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(product: Product) {
    setBusyId(product.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !product.active }),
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

  async function duplicate(product: Product) {
    setBusyId(product.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}/duplicate`, {
        method: "POST",
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Duplicate failed");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Duplicate failed");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(product: Product) {
    if (!window.confirm(`حذف المنتج «${product.name.ar || product.name.en}» نهائيًا؟`)) {
      return;
    }
    setBusyId(product.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Delete failed");
      if (draft.id === product.id) startNew();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusyId(null);
    }
  }

  const filtered = products.filter((product) => {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return `${product.name.ar} ${product.name.en} ${product.slug} ${product.baseSku}`
      .toLowerCase()
      .includes(needle);
  });

  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[340px_1fr]">
      <div className="h-fit rounded-2xl border border-border/70 bg-white p-4 shadow-soft">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold text-brand-deep">كل المنتجات</h2>
          <Button size="sm" onClick={startNew}>
            <Plus className="size-4" /> جديد
          </Button>
        </div>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث بالاسم أو الكود"
            className="ps-9"
          />
        </div>

        {loading ? (
          <div className="grid place-items-center py-10 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            لا توجد منتجات بعد.
          </p>
        ) : (
          <ul className="mt-3 max-h-[70vh] space-y-2 overflow-y-auto pe-1">
            {filtered.map((product) => (
              <li
                key={product.id}
                className={cn(
                  "rounded-xl border p-2.5 transition-colors",
                  draft.id === product.id
                    ? "border-brand-500 bg-brand-50/70"
                    : "border-border/70 hover:bg-muted/40",
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {product.images[0] ? (
                      <Image
                        src={product.images[0].url}
                        alt={product.name.ar || product.name.en}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : null}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {product.name.ar || product.name.en}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {product.baseSku} · {product.finalPrice} {product.currency}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {product.active ? "منشور" : "مسودة"} ·{" "}
                      {product.totalStock} قطعة
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  <Button size="sm" variant="outline" onClick={() => startEdit(product)}>
                    تعديل
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busyId === product.id}
                    onClick={() => toggle(product)}
                  >
                    {product.active ? "إخفاء" : "نشر"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busyId === product.id}
                    onClick={() => duplicate(product)}
                  >
                    <Copy className="size-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    disabled={busyId === product.id}
                    onClick={() => remove(product)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div
        ref={formRef}
        className="rounded-2xl border border-border/70 bg-white p-5 shadow-soft"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-brand-deep">
              {draft.id ? "تعديل المنتج" : "منتج جديد"}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              الحقول المطلوبة: الاسم، الوصف، صورة واحدة على الأقل، القسم، البراند، السعر والكود.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {draft.id && (
              <Button variant="ghost" size="sm" onClick={startNew}>
                جديد
              </Button>
            )}
            <Button onClick={save} disabled={saving || uploading}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              {draft.id ? "حفظ التعديلات" : "إنشاء المنتج"}
            </Button>
          </div>
        </div>

        {error && (
          <p className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {success && (
          <p className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <Check className="size-4" /> {success}
          </p>
        )}

        <div className="no-scrollbar mt-4 flex gap-1 overflow-x-auto border-b border-border/70 pb-2">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                tab === item.key
                  ? "bg-foreground text-white"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-5">
          {tab === "basic" && (
            <>
              <LocalizedInput
                label="اسم المنتج"
                value={draft.name}
                onChange={(name) => update({ name })}
                required
              />
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <div className="space-y-1.5">
                  <Label>Slug</Label>
                  <Input
                    value={draft.slug}
                    onChange={(event) => update({ slug: event.target.value })}
                    placeholder="smart-switch"
                    dir="ltr"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="self-end"
                  onClick={() => update({ slug: slugify(draft.name.en || draft.name.ar) })}
                >
                  توليد
                </Button>
              </div>
              <LocalizedInput
                label="وصف مختصر"
                value={draft.shortDescription}
                onChange={(shortDescription) => update({ shortDescription })}
                required
              />
              <LocalizedInput
                label="الوصف الكامل"
                value={draft.description}
                onChange={(description) => update({ description })}
                textarea
                required
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>القسم</Label>
                  <select
                    value={draft.categoryId}
                    onChange={(event) => update({ categoryId: event.target.value })}
                    className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
                  >
                    {taxonomy.categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name.ar}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label>البراند</Label>
                  <select
                    value={draft.brandId}
                    onChange={(event) => update({ brandId: event.target.value })}
                    className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
                  >
                    {taxonomy.brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name.ar}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>التاجات</Label>
                <div className="flex flex-wrap gap-3 rounded-xl border border-border/70 p-3">
                  {taxonomy.tags.map((tag) => (
                    <Toggle
                      key={tag.id}
                      label={tag.name.ar}
                      checked={draft.tagIds.includes(tag.id)}
                      onChange={(checked) =>
                        update({
                          tagIds: checked
                            ? [...draft.tagIds, tag.id]
                            : draft.tagIds.filter((id) => id !== tag.id),
                        })
                      }
                    />
                  ))}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>كود المنتج الأساسي (SKU)</Label>
                  <Input
                    value={draft.baseSku}
                    onChange={(event) => update({ baseSku: event.target.value })}
                    dir="ltr"
                  />
                </div>
                <div className="flex flex-wrap items-end gap-4">
                  <Toggle
                    label="منشور"
                    checked={draft.active}
                    onChange={(active) => update({ active })}
                  />
                  <Toggle
                    label="مميز"
                    checked={draft.featured}
                    onChange={(featured) => update({ featured })}
                  />
                  <Toggle
                    label="جديد"
                    checked={draft.newArrival}
                    onChange={(newArrival) => update({ newArrival })}
                  />
                </div>
              </div>
            </>
          )}

          {tab === "media" && (
            <>
              <div className="rounded-2xl border border-dashed border-border p-4">
                <Label className="flex cursor-pointer items-center gap-2">
                  <Upload className="size-4" />
                  رفع صور المنتج
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(event) => void uploadFiles(event.target.files)}
                  />
                </Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  يتم ضغط الصور ورفعها على Cloudinary. أول صورة تكون الأساسية.
                </p>
                {uploading && (
                  <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="size-3.5 animate-spin" /> جاري الرفع...
                  </p>
                )}
              </div>

              {draft.images.length === 0 ? (
                <div className="grid place-items-center rounded-2xl border border-dashed border-border py-12 text-sm text-muted-foreground">
                  <ImagePlus className="mb-2 size-7" />
                  لا توجد صور بعد.
                </div>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {draft.images.map((image, index) => (
                    <li
                      key={image.id}
                      className="rounded-2xl border border-border/70 p-3"
                    >
                      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                        <Image
                          src={image.url}
                          alt={image.alt.ar || image.alt.en}
                          fill
                          sizes="240px"
                          className="object-cover"
                        />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1">
                        <Button
                          size="sm"
                          variant={image.isPrimary ? "default" : "outline"}
                          onClick={() =>
                            update({
                              images: draft.images.map((item) => ({
                                ...item,
                                isPrimary: item.id === image.id,
                              })),
                            })
                          }
                        >
                          {image.isPrimary ? "أساسية" : "اجعلها أساسية"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={index === 0}
                          onClick={() => {
                            const next = [...draft.images];
                            [next[index - 1], next[index]] = [next[index]!, next[index - 1]!];
                            update({ images: next.map((item, order) => ({ ...item, order })) });
                          }}
                        >
                          ↑
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={index === draft.images.length - 1}
                          onClick={() => {
                            const next = [...draft.images];
                            [next[index + 1], next[index]] = [next[index]!, next[index + 1]!];
                            update({ images: next.map((item, order) => ({ ...item, order })) });
                          }}
                        >
                          ↓
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() =>
                            update({
                              images: draft.images
                                .filter((item) => item.id !== image.id)
                                .map((item, order) => ({
                                  ...item,
                                  order,
                                  isPrimary: order === 0 ? true : item.isPrimary,
                                })),
                            })
                          }
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                      <div className="mt-2 grid gap-1.5">
                        <Input
                          value={image.alt.ar}
                          onChange={(event) =>
                            update({
                              images: draft.images.map((item) =>
                                item.id === image.id
                                  ? { ...item, alt: { ...item.alt, ar: event.target.value } }
                                  : item,
                              ),
                            })
                          }
                          placeholder="Alt عربي"
                        />
                        <Input
                          value={image.alt.en}
                          onChange={(event) =>
                            update({
                              images: draft.images.map((item) =>
                                item.id === image.id
                                  ? { ...item, alt: { ...item.alt, en: event.target.value } }
                                  : item,
                              ),
                            })
                          }
                          placeholder="Alt English"
                        />
                        <select
                          value={image.variantId ?? ""}
                          onChange={(event) =>
                            update({
                              images: draft.images.map((item) =>
                                item.id === image.id
                                  ? { ...item, variantId: event.target.value || null }
                                  : item,
                              ),
                            })
                          }
                          className="h-9 rounded-md border border-input bg-white px-2 text-xs"
                        >
                          <option value="">صورة عامة</option>
                          {draft.variants.map((variant) => (
                            <option key={variant.id} value={variant.id}>
                              {variant.name.ar || variant.name.en}
                            </option>
                          ))}
                        </select>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {tab === "pricing" && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>السعر (EGP)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={draft.price}
                    onChange={(event) => update({ price: Number(event.target.value) })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>نوع الخصم</Label>
                  <select
                    value={draft.discount.type}
                    onChange={(event) =>
                      update({
                        discount: {
                          ...draft.discount,
                          type: event.target.value as "none" | "percentage" | "fixed",
                        },
                      })
                    }
                    className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
                  >
                    <option value="none">بدون</option>
                    <option value="percentage">نسبة %</option>
                    <option value="fixed">مبلغ ثابت</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label>قيمة الخصم</Label>
                  <Input
                    type="number"
                    min={0}
                    value={draft.discount.value}
                    onChange={(event) =>
                      update({
                        discount: {
                          ...draft.discount,
                          value: Number(event.target.value),
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>بداية الخصم</Label>
                  <Input
                    type="datetime-local"
                    value={dateValue(draft.discount.startsAt)}
                    onChange={(event) =>
                      update({
                        discount: {
                          ...draft.discount,
                          startsAt: stampFromDate(event.target.value),
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>نهاية الخصم</Label>
                  <Input
                    type="datetime-local"
                    value={dateValue(draft.discount.endsAt)}
                    onChange={(event) =>
                      update({
                        discount: {
                          ...draft.discount,
                          endsAt: stampFromDate(event.target.value),
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>المخزون</Label>
                  <Input
                    type="number"
                    min={0}
                    value={draft.stock}
                    onChange={(event) => update({ stock: Number(event.target.value) })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>حد المخزون المنخفض</Label>
                  <Input
                    type="number"
                    min={0}
                    value={draft.lowStockThreshold}
                    onChange={(event) =>
                      update({ lowStockThreshold: Number(event.target.value) })
                    }
                  />
                </div>
                <div className="flex items-end pb-2">
                  <Toggle
                    label="تتبع المخزون"
                    checked={draft.trackInventory}
                    onChange={(trackInventory) => update({ trackInventory })}
                  />
                </div>
              </div>
            </>
          )}

          {tab === "variants" && (
            <>
              <div className="flex items-center justify-between gap-3">
                <Toggle
                  label="المنتج له ألوان / متغيرات"
                  checked={draft.hasVariants}
                  onChange={(hasVariants) => update({ hasVariants })}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    update({
                      hasVariants: true,
                      variants: [
                        ...draft.variants,
                        {
                          id: `v-${Date.now()}`,
                          name: lt(),
                          hex: "#1d1d1f",
                          sku: `${draft.baseSku}-${draft.variants.length + 1}`,
                          stock: 0,
                          priceOverride: null,
                          images: [],
                          active: true,
                          order: draft.variants.length,
                        },
                      ],
                    })
                  }
                >
                  <Plus className="size-4" /> إضافة لون
                </Button>
              </div>
              {draft.variants.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  لا توجد متغيرات. لو المنتج بلون واحد، اتركه بدون متغيرات.
                </p>
              ) : (
                <ul className="space-y-3">
                  {draft.variants.map((variant, index) => (
                    <li key={variant.id} className="rounded-2xl border border-border/70 p-3">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Input
                          value={variant.name.ar}
                          onChange={(event) =>
                            update({
                              variants: draft.variants.map((item) =>
                                item.id === variant.id
                                  ? { ...item, name: { ...item.name, ar: event.target.value } }
                                  : item,
                              ),
                            })
                          }
                          placeholder="اللون عربي"
                        />
                        <Input
                          value={variant.name.en}
                          onChange={(event) =>
                            update({
                              variants: draft.variants.map((item) =>
                                item.id === variant.id
                                  ? { ...item, name: { ...item.name, en: event.target.value } }
                                  : item,
                              ),
                            })
                          }
                          placeholder="Colour English"
                        />
                      </div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-4">
                        <Input
                          value={variant.hex}
                          onChange={(event) =>
                            update({
                              variants: draft.variants.map((item) =>
                                item.id === variant.id
                                  ? { ...item, hex: event.target.value }
                                  : item,
                              ),
                            })
                          }
                          placeholder="#000000"
                          dir="ltr"
                        />
                        <Input
                          value={variant.sku}
                          onChange={(event) =>
                            update({
                              variants: draft.variants.map((item) =>
                                item.id === variant.id
                                  ? { ...item, sku: event.target.value }
                                  : item,
                              ),
                            })
                          }
                          placeholder="SKU"
                          dir="ltr"
                        />
                        <Input
                          type="number"
                          min={0}
                          value={variant.stock}
                          onChange={(event) =>
                            update({
                              variants: draft.variants.map((item) =>
                                item.id === variant.id
                                  ? { ...item, stock: Number(event.target.value) }
                                  : item,
                              ),
                            })
                          }
                          placeholder="المخزون"
                        />
                        <Input
                          type="number"
                          min={0}
                          value={variant.priceOverride ?? ""}
                          onChange={(event) =>
                            update({
                              variants: draft.variants.map((item) =>
                                item.id === variant.id
                                  ? {
                                      ...item,
                                      priceOverride:
                                        event.target.value === ""
                                          ? null
                                          : Number(event.target.value),
                                    }
                                  : item,
                              ),
                            })
                          }
                          placeholder="سعر خاص"
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <Toggle
                          label="نشط"
                          checked={variant.active}
                          onChange={(active) =>
                            update({
                              variants: draft.variants.map((item) =>
                                item.id === variant.id ? { ...item, active } : item,
                              ),
                            })
                          }
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() =>
                            update({
                              variants: draft.variants
                                .filter((item) => item.id !== variant.id)
                                .map((item, order) => ({ ...item, order })),
                            })
                          }
                        >
                          <Trash2 className="size-3.5" /> حذف
                        </Button>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        ترتيب اللون: {index + 1}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {tab === "options" && (
            <>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">خيارات المنتج (Configurator)</h3>
                  <p className="text-xs text-muted-foreground">
                    مثال: Switch/Sensor، Wi-Fi/Zigbee، Flat/Concealed، عدد الخطوط.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    update({
                      optionGroups: [
                        ...draft.optionGroups,
                        {
                          id: `group-${Date.now()}`,
                          key: "device-type",
                          label: lt("النوع", "Type"),
                          required: true,
                          order: draft.optionGroups.length,
                          values: [],
                        },
                      ],
                    })
                  }
                >
                  <Plus className="size-4" /> مجموعة
                </Button>
              </div>

              {draft.optionGroups.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  لا توجد خيارات. أضف مجموعة لو المنتج بيتظبط حسب النوع أو البروتوكول أو عدد الخطوط.
                </p>
              ) : (
                <ul className="space-y-4">
                  {draft.optionGroups.map((group, groupIndex) => (
                    <li key={group.id} className="rounded-2xl border border-border/70 p-3">
                      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                        <Input
                          value={group.label.ar}
                          onChange={(event) =>
                            update({
                              optionGroups: draft.optionGroups.map((item) =>
                                item.id === group.id
                                  ? { ...item, label: { ...item.label, ar: event.target.value } }
                                  : item,
                              ),
                            })
                          }
                          placeholder="اسم المجموعة عربي"
                        />
                        <Input
                          value={group.label.en}
                          onChange={(event) =>
                            update({
                              optionGroups: draft.optionGroups.map((item) =>
                                item.id === group.id
                                  ? { ...item, label: { ...item.label, en: event.target.value } }
                                  : item,
                              ),
                            })
                          }
                          placeholder="Group label English"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() =>
                            update({
                              optionGroups: draft.optionGroups
                                .filter((item) => item.id !== group.id)
                                .map((item, order) => ({ ...item, order })),
                            })
                          }
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <Input
                          value={group.key}
                          onChange={(event) =>
                            update({
                              optionGroups: draft.optionGroups.map((item) =>
                                item.id === group.id ? { ...item, key: event.target.value } : item,
                              ),
                            })
                          }
                          placeholder="key: protocol / mounting / gangs"
                          dir="ltr"
                        />
                        <div className="flex items-center gap-4">
                          <Toggle
                            label="إجباري"
                            checked={group.required}
                            onChange={(required) =>
                              update({
                                optionGroups: draft.optionGroups.map((item) =>
                                  item.id === group.id ? { ...item, required } : item,
                                ),
                              })
                            }
                          />
                          <span className="text-xs text-muted-foreground">
                            ترتيب {groupIndex + 1}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 space-y-2">
                        {group.values.map((value) => (
                          <div
                            key={value.id}
                            className="grid gap-2 rounded-xl bg-muted/40 p-2 sm:grid-cols-[1fr_1fr_90px_100px_auto]"
                          >
                            <Input
                              value={value.label.ar}
                              onChange={(event) =>
                                update({
                                  optionGroups: draft.optionGroups.map((item) =>
                                    item.id === group.id
                                      ? {
                                          ...item,
                                          values: item.values.map((v) =>
                                            v.id === value.id
                                              ? { ...v, label: { ...v.label, ar: event.target.value } }
                                              : v,
                                          ),
                                        }
                                      : item,
                                  ),
                                })
                              }
                              placeholder="القيمة عربي"
                            />
                            <Input
                              value={value.label.en}
                              onChange={(event) =>
                                update({
                                  optionGroups: draft.optionGroups.map((item) =>
                                    item.id === group.id
                                      ? {
                                          ...item,
                                          values: item.values.map((v) =>
                                            v.id === value.id
                                              ? { ...v, label: { ...v.label, en: event.target.value } }
                                              : v,
                                          ),
                                        }
                                      : item,
                                  ),
                                })
                              }
                              placeholder="Value English"
                            />
                            <Input
                              type="number"
                              value={value.priceDelta}
                              onChange={(event) =>
                                update({
                                  optionGroups: draft.optionGroups.map((item) =>
                                    item.id === group.id
                                      ? {
                                          ...item,
                                          values: item.values.map((v) =>
                                            v.id === value.id
                                              ? { ...v, priceDelta: Number(event.target.value) }
                                              : v,
                                          ),
                                        }
                                      : item,
                                  ),
                                })
                              }
                              placeholder="+ سعر"
                            />
                            <Input
                              value={value.skuSuffix}
                              onChange={(event) =>
                                update({
                                  optionGroups: draft.optionGroups.map((item) =>
                                    item.id === group.id
                                      ? {
                                          ...item,
                                          values: item.values.map((v) =>
                                            v.id === value.id
                                              ? { ...v, skuSuffix: event.target.value }
                                              : v,
                                          ),
                                        }
                                      : item,
                                  ),
                                })
                              }
                              placeholder="SKU"
                              dir="ltr"
                            />
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive"
                              onClick={() =>
                                update({
                                  optionGroups: draft.optionGroups.map((item) =>
                                    item.id === group.id
                                      ? {
                                          ...item,
                                          values: item.values
                                            .filter((v) => v.id !== value.id)
                                            .map((v, order) => ({ ...v, order })),
                                        }
                                      : item,
                                  ),
                                })
                              }
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            update({
                              optionGroups: draft.optionGroups.map((item) =>
                                item.id === group.id
                                  ? {
                                      ...item,
                                      values: [
                                        ...item.values,
                                        {
                                          id: `value-${Date.now()}`,
                                          label: lt(),
                                          priceDelta: 0,
                                          skuSuffix: "",
                                          active: true,
                                          order: item.values.length,
                                          metadata: null,
                                        },
                                      ],
                                    }
                                  : item,
                              ),
                            })
                          }
                        >
                          <Plus className="size-3.5" /> قيمة
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {tab === "content" && (
            <>
              <LocalizedInput
                label="في العلبة"
                value={draft.whatsInBox}
                onChange={(whatsInBox) => update({ whatsInBox })}
                textarea
                required
              />
              <LocalizedInput
                label="الضمان"
                value={draft.warranty}
                onChange={(warranty) => update({ warranty })}
                textarea
                required
              />
              <LocalizedInput
                label="طريقة العمل"
                value={draft.howItWorks ?? lt()}
                onChange={(howItWorks) => update({ howItWorks })}
                textarea
              />
              <LocalizedInput
                label="نصائح التركيب"
                value={draft.installationTips ?? lt()}
                onChange={(installationTips) => update({ installationTips })}
                textarea
              />

              <div className="rounded-2xl border border-border/70 p-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">أهم المميزات</h3>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      update({
                        highlights: [
                          ...draft.highlights,
                          { id: `h-${Date.now()}`, text: lt(), order: draft.highlights.length },
                        ],
                      })
                    }
                  >
                    <Plus className="size-3.5" /> إضافة
                  </Button>
                </div>
                <div className="mt-2 space-y-2">
                  {draft.highlights.map((item) => (
                    <div key={item.id} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                      <Input
                        value={item.text.ar}
                        onChange={(event) =>
                          update({
                            highlights: draft.highlights.map((h) =>
                              h.id === item.id ? { ...h, text: { ...h.text, ar: event.target.value } } : h,
                            ),
                          })
                        }
                        placeholder="ميزة عربي"
                      />
                      <Input
                        value={item.text.en}
                        onChange={(event) =>
                          update({
                            highlights: draft.highlights.map((h) =>
                              h.id === item.id ? { ...h, text: { ...h.text, en: event.target.value } } : h,
                            ),
                          })
                        }
                        placeholder="Feature English"
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() =>
                          update({
                            highlights: draft.highlights
                              .filter((h) => h.id !== item.id)
                              .map((h, order) => ({ ...h, order })),
                          })
                        }
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border/70 p-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">الاستخدامات</h3>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      update({
                        applications: [
                          ...draft.applications,
                          { id: `a-${Date.now()}`, text: lt(), order: draft.applications.length },
                        ],
                      })
                    }
                  >
                    <Plus className="size-3.5" /> إضافة
                  </Button>
                </div>
                <div className="mt-2 space-y-2">
                  {draft.applications.map((item) => (
                    <div key={item.id} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                      <Input
                        value={item.text.ar}
                        onChange={(event) =>
                          update({
                            applications: draft.applications.map((a) =>
                              a.id === item.id ? { ...a, text: { ...a.text, ar: event.target.value } } : a,
                            ),
                          })
                        }
                        placeholder="استخدام عربي"
                      />
                      <Input
                        value={item.text.en}
                        onChange={(event) =>
                          update({
                            applications: draft.applications.map((a) =>
                              a.id === item.id ? { ...a, text: { ...a.text, en: event.target.value } } : a,
                            ),
                          })
                        }
                        placeholder="Application English"
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() =>
                          update({
                            applications: draft.applications
                              .filter((a) => a.id !== item.id)
                              .map((a, order) => ({ ...a, order })),
                          })
                        }
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border/70 p-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">أسئلة شائعة</h3>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      update({
                        faqs: [
                          ...draft.faqs,
                          {
                            id: `faq-${Date.now()}`,
                            question: lt(),
                            answer: lt(),
                            order: draft.faqs.length,
                          },
                        ],
                      })
                    }
                  >
                    <Plus className="size-3.5" /> سؤال
                  </Button>
                </div>
                <div className="mt-2 space-y-3">
                  {draft.faqs.map((item) => (
                    <div key={item.id} className="rounded-xl bg-muted/40 p-2">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Input
                          value={item.question.ar}
                          onChange={(event) =>
                            update({
                              faqs: draft.faqs.map((f) =>
                                f.id === item.id ? { ...f, question: { ...f.question, ar: event.target.value } } : f,
                              ),
                            })
                          }
                          placeholder="السؤال عربي"
                        />
                        <Input
                          value={item.question.en}
                          onChange={(event) =>
                            update({
                              faqs: draft.faqs.map((f) =>
                                f.id === item.id ? { ...f, question: { ...f.question, en: event.target.value } } : f,
                              ),
                            })
                          }
                          placeholder="Question English"
                        />
                      </div>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <Input
                          value={item.answer.ar}
                          onChange={(event) =>
                            update({
                              faqs: draft.faqs.map((f) =>
                                f.id === item.id ? { ...f, answer: { ...f.answer, ar: event.target.value } } : f,
                              ),
                            })
                          }
                          placeholder="الإجابة عربي"
                        />
                        <Input
                          value={item.answer.en}
                          onChange={(event) =>
                            update({
                              faqs: draft.faqs.map((f) =>
                                f.id === item.id ? { ...f, answer: { ...f.answer, en: event.target.value } } : f,
                              ),
                            })
                          }
                          placeholder="Answer English"
                        />
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="mt-1 text-destructive"
                        onClick={() =>
                          update({
                            faqs: draft.faqs
                              .filter((f) => f.id !== item.id)
                              .map((f, order) => ({ ...f, order })),
                          })
                        }
                      >
                        <Trash2 className="size-3.5" /> حذف
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "seo" && (
            <>
              <LocalizedInput
                label="SEO Title"
                value={draft.seo.title}
                onChange={(title) => update({ seo: { ...draft.seo, title } })}
                required
              />
              <LocalizedInput
                label="SEO Description"
                value={draft.seo.description}
                onChange={(description) => update({ seo: { ...draft.seo, description } })}
                textarea
                required
              />
              <div className="space-y-1.5">
                <Label>صورة OG (اختياري)</Label>
                <Input
                  value={draft.seo.ogImage ?? ""}
                  onChange={(event) =>
                    update({ seo: { ...draft.seo, ogImage: event.target.value || null } })
                  }
                  placeholder="https://..."
                  dir="ltr"
                />
              </div>
              <div className="rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground">
                سيتم استخدام اسم المنتج والوصف المختصر تلقائيًا لو تركت الحقول فارغة عند الحفظ.
              </div>
            </>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
          <p className="text-xs text-muted-foreground">
            {draft.id ? `ID: ${draft.id}` : "منتج جديد — لن يظهر في المتجر قبل النشر."}
          </p>
          <Button onClick={save} disabled={saving || uploading}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {draft.id ? "حفظ التعديلات" : "إنشاء المنتج"}
          </Button>
        </div>
      </div>
    </div>
  );
}
