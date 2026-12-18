"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  FolderTree,
  ImagePlus,
  Layers,
  Loader2,
  Package,
  Pencil,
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
  LocalizedText,
  Product,
  ProductImage,
  Tag as ProductTag,
} from "@/types/models";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Draft = ProductInput & { id?: string };
type View = "brands" | "products" | "form";
type StatusFilter = "all" | "published" | "draft";

const NO_BRAND = "__none__";
const ALL_BRANDS = "all";
const ALL_CATEGORIES = "all";

function lt(ar = "", en = ""): LocalizedText {
  return { ar, en };
}

function localized(
  value: { ar?: string; en?: string } | null | undefined,
  fallbackAr = "",
  fallbackEn = "",
): LocalizedText {
  const ar = value?.ar?.trim() ?? "";
  const en = value?.en?.trim() ?? "";
  if (!ar && !en) return { ar: fallbackAr, en: fallbackEn || fallbackAr };
  return { ar: ar || en, en: en || ar };
}

function emptyDraft(taxonomy: {
  categories: Category[];
  brands: Brand[];
}, brandId = ""): Draft {
  return {
    slug: "",
    name: lt(),
    shortDescription: lt(),
    description: lt(),
    categoryId: taxonomy.categories[0]?.id ?? "",
    brandId,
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
    whatsInBox: lt("المنتج + دليل الاستخدام", "Product + user guide"),
    warranty: lt("ضمان سنة ضد عيوب الصناعة", "1-year warranty"),
    baseSku: "",
    price: 0,
    discount: { type: "none", value: 0, startsAt: null, endsAt: null },
    currency: "EGP",
    stock: 0,
    lowStockThreshold: 3,
    trackInventory: false,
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
    brandId: product.brandId ?? "",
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

function PairField({
  label,
  value,
  onChange,
  textarea = false,
  arRequired = false,
  placeholderEn = "Optional English",
}: {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  textarea?: boolean;
  arRequired?: boolean;
  placeholderEn?: string;
}) {
  const Control = textarea ? "textarea" : Input;
  return (
    <div className="space-y-1.5">
      <Label>
        {label}
        {arRequired && <span className="text-destructive"> *</span>}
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
            className={cn(textarea && "min-h-24", "pe-8")}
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
            placeholder={placeholderEn}
            className={cn(textarea && "min-h-24", "pe-8")}
          />
        </div>
      </div>
    </div>
  );
}

function NewBrandForm({
  onCreate,
  onCancel,
}: {
  onCreate: (nameAr: string, nameEn: string) => Promise<Brand>;
  onCancel: () => void;
}) {
  const [ar, setAr] = useState("");
  const [en, setEn] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    if (!ar.trim()) {
      setErr("اكتب اسم الشركة بالعربي على الأقل.");
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      await onCreate(ar.trim(), en.trim() || ar.trim());
    } catch (e) {
      setErr(e instanceof Error ? e.message : "تعذر إنشاء الشركة.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-brand-200 bg-brand-50/40 p-4">
      <p className="text-sm font-semibold text-brand-deep">إضافة شركة جديدة</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Input
          value={ar}
          onChange={(event) => setAr(event.target.value)}
          placeholder="اسم الشركة بالعربي *"
          autoFocus
        />
        <Input
          value={en}
          onChange={(event) => setEn(event.target.value)}
          placeholder="الاسم بالإنجليزي (اختياري)"
        />
      </div>
      {err && <p className="mt-2 text-xs text-destructive">{err}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" type="button" onClick={() => void submit()} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
          حفظ الشركة
        </Button>
        <Button size="sm" type="button" variant="ghost" onClick={onCancel}>
          إلغاء
        </Button>
      </div>
    </div>
  );
}

export function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [taxonomy, setTaxonomy] = useState<{
    categories: Category[];
    brands: Brand[];
    tags: ProductTag[];
  }>({ categories: [], brands: [], tags: [] });
  const [view, setView] = useState<View>("brands");
  const [activeBrand, setActiveBrand] = useState<string>(ALL_BRANDS);
  const [activeCategory, setActiveCategory] = useState<string>(ALL_CATEGORIES);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");

  const [draft, setDraft] = useState<Draft>(() => emptyDraft({ categories: [], brands: [] }));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showBrandForm, setShowBrandForm] = useState(false);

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
        tags: taxonomyData.tags as ProductTag[],
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر تحميل البيانات.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const brandById = useMemo(
    () => new Map(taxonomy.brands.map((brand) => [brand.id, brand])),
    [taxonomy.brands],
  );
  const categoryById = useMemo(
    () => new Map(taxonomy.categories.map((category) => [category.id, category])),
    [taxonomy.categories],
  );

  const statsByBrand = useMemo(() => {
    const map = new Map<string, { total: number; published: number }>();
    for (const product of products) {
      const key = product.brandId || "";
      const current = map.get(key) ?? { total: 0, published: 0 };
      current.total += 1;
      if (product.active) current.published += 1;
      map.set(key, current);
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      if (activeBrand !== ALL_BRANDS) {
        if (activeBrand === NO_BRAND) {
          if (product.brandId) return false;
        } else if (product.brandId !== activeBrand) {
          return false;
        }
      }
      if (activeCategory !== ALL_CATEGORIES && product.categoryId !== activeCategory) {
        return false;
      }
      if (statusFilter === "published" && !product.active) return false;
      if (statusFilter === "draft" && product.active) return false;
      if (!needle) return true;
      return `${product.name.ar} ${product.name.en} ${product.slug} ${product.baseSku}`
        .toLowerCase()
        .includes(needle);
    });
  }, [products, activeBrand, activeCategory, statusFilter, query]);

  function update(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setSuccess(null);
  }

  function openBrands() {
    setView("brands");
    setShowBrandForm(false);
  }

  function openProducts(brandId: string) {
    setActiveBrand(brandId);
    setActiveCategory(ALL_CATEGORIES);
    setStatusFilter("all");
    setQuery("");
    setShowBrandForm(false);
    setView("products");
  }

  function startNew(presetBrand?: string) {
    setError(null);
    setSuccess(null);
    setShowBrandForm(false);
    const normalizedBrand =
      presetBrand === NO_BRAND
        ? NO_BRAND
        : presetBrand && presetBrand !== ALL_BRANDS
          ? presetBrand
          : ALL_BRANDS;
    setActiveBrand(normalizedBrand);
    const brandId =
      normalizedBrand !== ALL_BRANDS && normalizedBrand !== NO_BRAND
        ? normalizedBrand
        : "";
    const categoryId =
      activeCategory !== ALL_CATEGORIES
        ? activeCategory
        : (taxonomy.categories[0]?.id ?? "");
    setDraft(emptyDraft(taxonomy, brandId));
    update({ categoryId });
    setView("form");
  }

  function changeBrandFilter(value: string) {
    setActiveBrand(value);
    setActiveCategory(ALL_CATEGORIES);
    setStatusFilter("all");
    setQuery("");
  }

  function startEdit(product: Product) {
    setError(null);
    setSuccess(null);
    setShowBrandForm(false);
    setDraft(fromProduct(product));
    setView("form");
  }

  async function handleCreateBrand(nameAr: string, nameEn: string): Promise<Brand> {
    const baseSlug = slugify(nameEn || nameAr) || `brand-${Date.now()}`;
    let slug = baseSlug;
    let n = 2;
    while (taxonomy.brands.some((brand) => brand.slug === slug)) {
      slug = `${baseSlug}-${n}`;
      n += 1;
    }
    const now = { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 };
    const brand: Brand = {
      id: `brand-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      slug,
      name: { ar: nameAr, en: nameEn || nameAr },
      description: { ar: nameAr, en: nameEn || nameAr },
      logo: null,
      website: "",
      order: taxonomy.brands.length,
      active: true,
      seo: {
        title: { ar: nameAr, en: nameEn || nameAr },
        description: { ar: nameAr, en: nameEn || nameAr },
        ogImage: null,
      },
      createdAt: now,
      updatedAt: now,
    };
    const res = await fetch("/api/admin/taxonomy", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categories: taxonomy.categories,
        brands: [...taxonomy.brands, brand],
        tags: taxonomy.tags,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      categories?: Category[];
      brands?: Brand[];
      tags?: ProductTag[];
    };
    if (!res.ok || !data.ok) {
      throw new Error(data.error || "تعذر إنشاء الشركة.");
    }
    setTaxonomy((current) => ({
      categories: data.categories ?? current.categories,
      brands: data.brands ?? [...current.brands, brand],
      tags: data.tags ?? current.tags,
    }));
    setShowBrandForm(false);
    if (view === "form") {
      setDraft((current) => ({ ...current, brandId: brand.id }));
    }
    setSuccess(`تمت إضافة شركة «${nameAr}».`);
    return brand;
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
            en: draft.name.en || draft.name.ar || "Product image",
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
      setError(e instanceof Error ? e.message : "تعذر رفع الصور.");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const name = localized(draft.name);
      if (!name.ar) {
        setError("اكتب اسم المنتج أولاً.");
        setSaving(false);
        return;
      }
      if (!draft.categoryId) {
        setError("اختار القسم أولاً.");
        setSaving(false);
        return;
      }
      if (draft.images.length === 0) {
        setError("ارفع صورة واحدة على الأقل للمنتج.");
        setSaving(false);
        return;
      }
      const shortDescription = localized(draft.shortDescription, name.ar, name.en);
      const description = localized(draft.description, shortDescription.ar, shortDescription.en);
      const { id, ...payload } = draft;
      const normalized: Record<string, unknown> = {
        ...payload,
        name,
        shortDescription,
        description,
        brandId: draft.brandId || "",
        slug:
          draft.slug.trim() ||
          slugify(name.en || name.ar) ||
          `product-${Date.now().toString(36)}`,
        baseSku: draft.baseSku.trim(),
        currency: draft.currency || "EGP",
        whatsInBox: localized(draft.whatsInBox, "المنتج + دليل الاستخدام", "Product + user guide"),
        warranty: localized(draft.warranty, "ضمان سنة ضد عيوب الصناعة", "1-year warranty"),
        images: draft.images.map((image, index) => ({
          ...image,
          alt: localized(image.alt, name.ar, name.en),
          order: index,
          isPrimary: image.isPrimary || index === 0,
        })),
        variants: draft.variants.map((variant, index) => ({
          ...variant,
          name: localized(
            variant.name,
            `${name.ar} - ${index + 1}`,
            `${name.en} - ${index + 1}`,
          ),
          sku: variant.sku.trim(),
          order: index,
        })),
        seo: {
          ...draft.seo,
          title: localized(draft.seo.title, name.ar, name.en),
          description: localized(draft.seo.description, shortDescription.ar, shortDescription.en),
        },
      };

      const res = await fetch(id ? `/api/admin/products/${id}` : "/api/admin/products", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(normalized),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        product?: Product;
      };
      if (!res.ok || !data.ok || !data.product) {
        throw new Error(data.error || "تعذر حفظ المنتج.");
      }
      const saved = data.product;
      await load();
      setSuccess(
        saved.active
          ? `تم حفظ المنتج ونشره في المتجر ✅ كود المنتج: ${saved.baseSku}`
          : `تم حفظ المنتج كمسودة ✅ كود المنتج: ${saved.baseSku}`,
      );
      setActiveBrand(saved.brandId ? saved.brandId : NO_BRAND);
      setView("products");
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر حفظ المنتج.");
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
      setError(e instanceof Error ? e.message : "تعذر تحديث حالة المنتج.");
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
      setSuccess("تم نسخ المنتج كمسودة.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر نسخ المنتج.");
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
      await load();
      setSuccess("تم حذف المنتج.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "تعذر حذف المنتج.");
    } finally {
      setBusyId(null);
    }
  }

  function brandName(brandId: string): string {
    if (!brandId || brandId === NO_BRAND) return "بدون شركة";
    const brand = brandById.get(brandId);
    return brand?.name.ar || brand?.name.en || "شركة محذوفة";
  }

  const publishedCount = products.filter((product) => product.active).length;

  return (
    <div className="mt-6 space-y-5">
      {error && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {success && (
        <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          <Check className="size-4 shrink-0" /> {success}
        </p>
      )}

      {loading ? (
        <div className="grid place-items-center rounded-2xl border border-border/70 bg-white py-20 text-muted-foreground">
          <Loader2 className="size-6 animate-spin" />
        </div>
      ) : view === "brands" ? (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-border/70 bg-white p-5 shadow-soft">
            <div>
              <h2 className="font-display text-xl font-semibold text-brand-deep">
                الشركات والمنتجات
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                اختار شركة عشان تشوف منتجاتها وتضيف أو تعدّل، أو اعرض كل المنتجات.
                {" "}
                <span className="font-medium text-brand-700">
                  {publishedCount} من {products.length} منتج منشور.
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/taxonomy">
                  <FolderTree className="size-4" /> الأقسام والشركات
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSuccess(null);
                  setShowBrandForm((current) => !current);
                }}
              >
                <Building2 className="size-4" /> شركة جديدة
              </Button>
              <Button size="sm" onClick={() => startNew()}>
                <Plus className="size-4" /> منتج جديد
              </Button>
            </div>
          </div>

          {showBrandForm && (
            <NewBrandForm
              onCreate={handleCreateBrand}
              onCancel={() => setShowBrandForm(false)}
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-brand-200 bg-brand-50/40 p-4 shadow-soft">
              <div className="flex items-start justify-between gap-2">
                <span className="grid size-11 place-items-center rounded-xl bg-white text-brand-700 shadow-sm">
                  <Layers className="size-5" />
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {products.length} منتج
                </span>
              </div>
              <h3 className="mt-3 font-semibold text-brand-deep">كل المنتجات</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                عرض وفلترة كل المنتجات حسب القسم أو الشركة أو الحالة.
              </p>
              <Button
                size="sm"
                className="mt-4 w-full"
                onClick={() => openProducts(ALL_BRANDS)}
              >
                فتح كل المنتجات
              </Button>
            </div>

            {taxonomy.brands.map((brand) => {
              const stats = statsByBrand.get(brand.id) ?? { total: 0, published: 0 };
              return (
                <div
                  key={brand.id}
                  className="flex flex-col rounded-2xl border border-border/70 bg-white p-4 shadow-soft transition hover:border-brand-200"
                >
                  <div className="flex items-start gap-3">
                    <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-border/60 bg-surface">
                      {brand.logo?.url ? (
                        <Image
                          src={brand.logo.url}
                          alt={brand.name.ar || brand.name.en}
                          fill
                          sizes="48px"
                          className="object-contain p-1"
                        />
                      ) : (
                        <span className="font-display text-xl font-semibold text-brand-deep">
                          {(brand.name.ar || brand.name.en || "?").slice(0, 1)}
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-brand-deep">
                        {brand.name.ar || brand.name.en}
                      </h3>
                      <p className="truncate text-xs text-muted-foreground">
                        {brand.name.en || brand.slug}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {stats.published} منشور · {stats.total - stats.published} مسودة
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => openProducts(brand.id)}
                    >
                      عرض المنتجات
                      <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      title="إضافة منتج لهذه الشركة"
                      onClick={() => startNew(brand.id)}
                    >
                      <Plus className="size-3.5" /> منتج
                    </Button>
                  </div>
                </div>
              );
            })}

            <div className="flex flex-col rounded-2xl border border-dashed border-border/80 bg-white/70 p-4">
              <div className="flex items-start gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                  <Package className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-brand-deep">بدون شركة</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {(() => {
                      const stats = statsByBrand.get("") ?? { total: 0, published: 0 };
                      return `${stats.published} منشور · ${stats.total - stats.published} مسودة`;
                    })()}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                منتجات مش مرتبطة بشركة — بتظهر عادي في المتجر حسب القسم.
              </p>
              <div className="mt-4 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => openProducts(NO_BRAND)}
                >
                  عرض المنتجات
                </Button>
                <Button size="sm" variant="outline" onClick={() => startNew(NO_BRAND)}>
                  <Plus className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </>
      ) : view === "products" ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={openBrands}>
                <ArrowLeft className="size-4 rtl:-scale-x-100" /> الشركات
              </Button>
              <div>
                <h2 className="font-display text-xl font-semibold text-brand-deep">
                  {activeBrand === ALL_BRANDS
                    ? "كل المنتجات"
                    : activeBrand === NO_BRAND
                      ? "منتجات بدون شركة"
                      : brandName(activeBrand)}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {filteredProducts.length} منتج ظاهر من {products.length}
                </p>
              </div>
            </div>
            <Button
              onClick={() =>
                startNew(activeBrand !== ALL_BRANDS ? activeBrand : undefined)
              }
            >
              <Plus className="size-4" /> إضافة منتج
            </Button>
          </div>

          <div className="rounded-2xl border border-border/70 bg-white p-4 shadow-soft">
            <div className="grid gap-3 md:grid-cols-[1fr_180px_180px_150px]">
              <div className="relative">
                <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="ابحث باسم المنتج أو الكود..."
                  className="ps-9"
                />
              </div>
              <select
                value={activeCategory}
                onChange={(event) => setActiveCategory(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
                aria-label="فلترة بالقسم"
              >
                <option value={ALL_CATEGORIES}>كل الأقسام</option>
                {taxonomy.categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name.ar || category.name.en}
                  </option>
                ))}
              </select>
              <select
                value={activeBrand}
                onChange={(event) => changeBrandFilter(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
                aria-label="فلترة بالشركة"
              >
                <option value={ALL_BRANDS}>كل الشركات</option>
                {taxonomy.brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name.ar || brand.name.en}
                  </option>
                ))}
                <option value={NO_BRAND}>بدون شركة</option>
              </select>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
                aria-label="فلترة بالحالة"
              >
                <option value="all">كل الحالات</option>
                <option value="published">منشور</option>
                <option value="draft">مسودة</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white/60 p-10 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-700">
                <Package className="size-6" />
              </span>
              <h3 className="mt-4 font-semibold text-brand-deep">
                مفيش منتجات مطابقة
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                غيّر الفلتر أو ابدأ بإضافة منتج جديد.
              </p>
              <Button
                className="mt-4"
                onClick={() => startNew(activeBrand !== ALL_BRANDS ? activeBrand : undefined)}
              >
                <Plus className="size-4" /> إضافة منتج
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => {
                const busy = busyId === product.id;
                const brand = product.brandId ? brandById.get(product.brandId) : undefined;
                const category = categoryById.get(product.categoryId);
                return (
                  <article
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-white shadow-soft"
                  >
                    <div className="flex gap-3 p-4">
                      <span className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-surface">
                        {product.images[0] ? (
                          <Image
                            src={product.images[0].url}
                            alt={product.name.ar || product.name.en}
                            fill
                            sizes="80px"
                            className="object-contain p-1"
                          />
                        ) : (
                          <span className="grid h-full place-items-center text-muted-foreground">
                            <ImagePlus className="size-5" />
                          </span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="line-clamp-2 text-sm font-semibold text-brand-deep">
                            {product.name.ar || product.name.en}
                          </h3>
                          <span
                            className={cn(
                              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                              product.active
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-muted text-muted-foreground",
                            )}
                          >
                            {product.active ? "منشور" : "مسودة"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {brand ? brand.name.ar || brand.name.en : "بدون شركة"}
                          {category ? ` · ${category.name.ar || category.name.en}` : ""}
                        </p>
                        <p className="mt-2 text-base font-bold text-brand-deep">
                          {product.finalPrice} {product.currency}
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground" dir="ltr">
                          SKU: {product.baseSku || "—"}
                        </p>
                      </div>
                    </div>
                    <div className="mt-auto flex flex-wrap gap-1.5 border-t border-border/60 bg-surface/40 p-3">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1"
                        onClick={() => startEdit(product)}
                      >
                        <Pencil className="size-3.5" /> تعديل
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() => void toggle(product)}
                      >
                        {product.active ? "إخفاء" : "نشر"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        title="نسخ المنتج"
                        onClick={() => void duplicate(product)}
                      >
                        <Copy className="size-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="ms-auto text-destructive"
                        disabled={busy}
                        title="حذف"
                        onClick={() => void remove(product)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setView("products")}
              >
                <ArrowLeft className="size-4 rtl:-scale-x-100" /> رجوع للمنتجات
              </Button>
              <Button variant="ghost" size="sm" onClick={openBrands}>
                الشركات
              </Button>
              <div>
                <h2 className="font-display text-xl font-semibold text-brand-deep">
                  {draft.id ? "تعديل المنتج" : "منتج جديد"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  املأ الأساسيات وانشر — الباقي بيتظبط تلقائيًا.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {draft.id && draft.slug && (
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/ar/product/${draft.slug}`} target="_blank">
                    عرض في المتجر
                  </Link>
                </Button>
              )}
              <Button onClick={() => void save()} disabled={saving || uploading}>
                {saving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                {draft.active ? "حفظ ونشر" : "حفظ كمسودة"}
              </Button>
            </div>
          </div>

          <div className="mx-auto max-w-4xl space-y-5">
            <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-soft">
              <h3 className="font-semibold text-brand-deep">1. الشركة والقسم</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>الشركة (اختياري)</Label>
                  <div className="flex gap-2">
                    <select
                      value={draft.brandId}
                      onChange={(event) => update({ brandId: event.target.value })}
                      className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
                    >
                      <option value="">بدون شركة</option>
                      {taxonomy.brands.map((brand) => (
                        <option key={brand.id} value={brand.id}>
                          {brand.name.ar || brand.name.en}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      title="إضافة شركة جديدة"
                      onClick={() => setShowBrandForm((current) => !current)}
                    >
                      <Plus className="size-4" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>القسم *</Label>
                  <select
                    value={draft.categoryId}
                    onChange={(event) => update({ categoryId: event.target.value })}
                    className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
                  >
                    {taxonomy.categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name.ar || category.name.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {showBrandForm && (
                <div className="mt-4">
                  <NewBrandForm
                    onCreate={handleCreateBrand}
                    onCancel={() => setShowBrandForm(false)}
                  />
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-soft">
              <h3 className="font-semibold text-brand-deep">2. بيانات المنتج</h3>
              <div className="mt-4 space-y-4">
                <PairField
                  label="اسم المنتج"
                  value={draft.name}
                  onChange={(name) => update({ name })}
                  arRequired
                  placeholderEn="English name (optional)"
                />
                <PairField
                  label="وصف مختصر"
                  value={draft.shortDescription}
                  onChange={(shortDescription) => update({ shortDescription })}
                  placeholderEn="Short description (optional)"
                />
                <PairField
                  label="التفاصيل"
                  value={draft.description}
                  onChange={(description) => update({ description })}
                  textarea
                  placeholderEn="Details (optional)"
                />
              </div>
            </section>

            <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-brand-deep">3. صور المنتج *</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    ارفع صورة أو أكثر — أول صورة هي الأساسية. الصور بتضغط وتترفع تلقائيًا.
                  </p>
                </div>
                <label
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-100",
                    uploading && "pointer-events-none opacity-60",
                  )}
                >
                  {uploading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  {uploading ? "جاري الرفع..." : "رفع صور"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(event) => void uploadFiles(event.target.files)}
                  />
                </label>
              </div>

              {draft.images.length === 0 ? (
                <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 py-10 text-center text-sm text-muted-foreground transition hover:border-brand-300">
                  <ImagePlus className="mb-2 size-7" />
                  اضغط هنا لاختيار صور المنتج
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(event) => void uploadFiles(event.target.files)}
                  />
                </label>
              ) : (
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {draft.images.map((image, index) => (
                    <li
                      key={image.id}
                      className={cn(
                        "rounded-2xl border p-2",
                        image.isPrimary ? "border-brand-500 bg-brand-50/40" : "border-border/70",
                      )}
                    >
                      <div className="relative aspect-square overflow-hidden rounded-xl bg-surface">
                        <Image
                          src={image.url}
                          alt={image.alt.ar || image.alt.en || "صورة منتج"}
                          fill
                          sizes="180px"
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        <Button
                          size="sm"
                          type="button"
                          variant={image.isPrimary ? "default" : "outline"}
                          className="h-7 px-2 text-[10px]"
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
                          type="button"
                          variant="ghost"
                          className="h-7 px-2 text-destructive"
                          onClick={() => {
                            const next = draft.images.filter((item) => item.id !== image.id);
                            update({
                              images: next.map((item, order) => ({
                                ...item,
                                order,
                                isPrimary: order === 0 ? true : item.isPrimary,
                              })),
                            });
                          }}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        صورة {index + 1}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-soft">
              <h3 className="font-semibold text-brand-deep">4. السعر والنشر</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>السعر (جنيه) *</Label>
                  <Input
                    type="number"
                    min={0}
                    value={draft.price}
                    onChange={(event) => update({ price: Number(event.target.value) })}
                    placeholder="مثال: 1500"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>كود المنتج (SKU) — اختياري</Label>
                  <Input
                    value={draft.baseSku}
                    onChange={(event) => update({ baseSku: event.target.value })}
                    placeholder="يتولد تلقائيًا لو تركته فاضي"
                    dir="ltr"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    مش لازم تكتبه — النظام بيولّد كود تلقائي زي <span dir="ltr">SM-XXXX-XX</span>.
                  </p>
                </div>
              </div>

              <details className="mt-4 rounded-xl border border-border/60 p-3">
                <summary className="cursor-pointer text-xs font-semibold text-muted-foreground">
                  خصم اختياري
                </summary>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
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
                    <option value="none">بدون خصم</option>
                    <option value="percentage">نسبة %</option>
                    <option value="fixed">مبلغ ثابت</option>
                  </select>
                  {draft.discount.type !== "none" && (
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
                      placeholder="قيمة الخصم"
                    />
                  )}
                </div>
              </details>

              <div className="mt-4 flex flex-wrap items-center gap-5 rounded-xl bg-surface/50 p-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={draft.active}
                    onChange={(event) => update({ active: event.target.checked })}
                    className="size-4 accent-[#0071e3]"
                  />
                  نشر المنتج في المتجر
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(event) => update({ featured: event.target.checked })}
                    className="size-4 accent-[#0071e3]"
                  />
                  منتج مميز
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={draft.newArrival}
                    onChange={(event) => update({ newArrival: event.target.checked })}
                    className="size-4 accent-[#0071e3]"
                  />
                  وصل حديثًا
                </label>
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                {draft.id
                  ? `ID: ${draft.id}${draft.baseSku ? ` · SKU: ${draft.baseSku}` : ""}`
                  : "منتج جديد — هيظهر في المتجر فور الحفظ لو «نشر» مفعّل."}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setView("products")}>
                  إلغاء
                </Button>
                <Button onClick={() => void save()} disabled={saving || uploading}>
                  {saving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  {draft.active ? "حفظ ونشر" : "حفظ كمسودة"}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
