"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ImportRow {
  row: number;
  rawSku: string;
  rawName: string;
  productId: string | null;
  productName: { ar: string; en: string } | null;
  variantId: string | null;
  oldPrice: number | null;
  newPrice: number | null;
  oldStock: number | null;
  newStock: number | null;
  status:
    | "matched"
    | "applied"
    | "unmatched"
    | "ambiguous"
    | "invalid"
    | "skipped";
  message?: string;
}

interface ImportSummary {
  total: number;
  matched: number;
  unmatched: number;
  ambiguous: number;
  invalid: number;
  applied: number;
  skipped: number;
}

interface ImportResult {
  fileName: string;
  dryRun: boolean;
  rows: ImportRow[];
  summary: ImportSummary;
}

const STATUS_STYLES: Record<ImportRow["status"], string> = {
  matched: "bg-blue-50 text-blue-700",
  applied: "bg-emerald-50 text-emerald-700",
  unmatched: "bg-amber-50 text-amber-700",
  ambiguous: "bg-amber-50 text-amber-700",
  invalid: "bg-rose-50 text-rose-700",
  skipped: "bg-neutral-100 text-neutral-600",
};

const STATUS_LABELS: Record<ImportRow["status"], string> = {
  matched: "مطابق",
  applied: "تم التحديث",
  unmatched: "غير موجود",
  ambiguous: "متكرر",
  invalid: "غير صالح",
  skipped: "متخطى",
};

function formatNumber(value: number | null): string {
  if (value === null) return "—";
  return new Intl.NumberFormat("ar-EG").format(value);
}

export function ImportManager() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"set" | "add">("set");
  const [updatePrices, setUpdatePrices] = useState(true);
  const [updateStock, setUpdateStock] = useState(true);
  const [updateDetails, setUpdateDetails] = useState(false);
  const [preview, setPreview] = useState<ImportResult | null>(null);
  const [applied, setApplied] = useState<ImportResult | null>(null);
  const [loading, setLoading] = useState<"preview" | "apply" | null>(null);
  const [error, setError] = useState<string | null>(null);

  function resetResults() {
    setPreview(null);
    setApplied(null);
    setError(null);
  }

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    resetResults();
  }

  async function submit(dryRun: boolean) {
    if (!file) {
      setError("اختر ملف CSV أو Excel أولاً.");
      return;
    }
    setLoading(dryRun ? "preview" : "apply");
    setError(null);

    try {
      const form = new FormData();
      form.set("file", file);
      form.set("mode", mode);
      form.set("updatePrices", String(updatePrices));
      form.set("updateStock", String(updateStock));
      form.set("updateDetails", String(updateDetails));
      form.set("dryRun", String(dryRun));

      const response = await fetch("/api/admin/import", {
        method: "POST",
        body: form,
      });
      const json = (await response.json()) as
        | ({ ok: true } & ImportResult)
        | { ok: false; error: string };

      if (!response.ok || !json.ok) {
        throw new Error(
          "error" in json ? json.error : "تعذّر قراءة الملف.",
        );
      }

      if (dryRun) {
        setPreview(json);
        setApplied(null);
      } else {
        setApplied(json);
        setPreview(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setLoading(null);
    }
  }

  const result = applied ?? preview;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-semibold text-brand-deep">رفع ملف الأسعار والمخزون</h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              ارفع ملف CSV أو Excel فيه أعمدة الكود/الاسم والسعر والكمية
              والتفاصيل. هنطابق كل صف مع المنتجات ونعرض لك التغييرات قبل
              التطبيق.
            </p>
          </div>
          <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
            <FileSpreadsheet className="size-5" />
          </span>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-surface/30 px-4 py-8 text-center transition-colors hover:border-brand-300 hover:bg-brand-50/40"
        >
          <Upload className="size-6 text-brand-600" />
          <span className="text-sm font-medium text-brand-deep">
            {file ? file.name : "اختر ملف CSV أو Excel"}
          </span>
          <span className="text-xs text-muted-foreground">
            الحد الأقصى 15 ميجابايت
          </span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
          onChange={onFileChange}
          className="hidden"
        />

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">طريقة تحديث الكمية</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  { value: "set", label: "استبدال الكمية" },
                  { value: "add", label: "إضافة للكمية" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setMode(option.value);
                    resetResults();
                  }}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                    mode === option.value
                      ? "border-brand-500 bg-brand-500 text-white"
                      : "border-border/70 bg-white text-muted-foreground hover:border-brand-300",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">خيارات التحديث</p>
            {[
              {
                label: "تحديث الأسعار",
                checked: updatePrices,
                set: setUpdatePrices,
              },
              {
                label: "تحديث المخزون",
                checked: updateStock,
                set: setUpdateStock,
              },
              {
                label: "تحديث الوصف والتفاصيل",
                checked: updateDetails,
                set: setUpdateDetails,
              },
            ].map((option) => (
              <label
                key={option.label}
                className="flex cursor-pointer items-center gap-2 text-sm text-foreground"
              >
                <input
                  type="checkbox"
                  checked={option.checked}
                  onChange={(event) => {
                    option.set(event.target.checked);
                    resetResults();
                  }}
                  className="size-4 rounded border-border accent-brand-600"
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => submit(true)}
            disabled={!file || loading !== null}
            className="gap-2"
          >
            {loading === "preview" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="size-4" />
            )}
            معاينة التغييرات
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => submit(false)}
            disabled={!file || loading !== null || !preview}
            className="gap-2"
          >
            {loading === "apply" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <CheckCircle2 className="size-4" />
            )}
            تطبيق التحديثات
          </Button>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          لازم تعمل معاينة الأول، وبعدها زر التطبيق يتفعّل.
        </p>
      </div>

      {result && (
        <div className="rounded-2xl border border-border/70 bg-white shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
            <div>
              <h2 className="font-semibold text-brand-deep">
                {applied ? "تم تطبيق التحديثات" : "معاينة التغييرات"}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {result.fileName} · {formatNumber(result.summary.total)} صف
              </p>
            </div>
            {applied ? (
              <CheckCircle2 className="size-5 text-emerald-600" />
            ) : (
              <AlertTriangle className="size-5 text-amber-500" />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 px-5 py-4 sm:grid-cols-4">
            {[
              { label: "مطابق", value: result.summary.matched },
              { label: "تم تحديثه", value: result.summary.applied },
              { label: "غير موجود", value: result.summary.unmatched },
              { label: "متخطى/غير صالح", value: result.summary.skipped + result.summary.invalid },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-border/60 bg-surface/30 px-3 py-2"
              >
                <p className="text-[11px] text-muted-foreground">{item.label}</p>
                <p className="text-lg font-semibold tabular-nums text-brand-deep">
                  {formatNumber(item.value)}
                </p>
              </div>
            ))}
          </div>

          <div className="max-h-[520px] overflow-auto border-t border-border/60">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="sticky top-0 bg-surface/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-start font-medium">#</th>
                  <th className="px-3 py-2 text-start font-medium">الكود / الاسم</th>
                  <th className="px-3 py-2 text-start font-medium">المنتج</th>
                  <th className="px-3 py-2 text-start font-medium">السعر</th>
                  <th className="px-3 py-2 text-start font-medium">الكمية</th>
                  <th className="px-3 py-2 text-start font-medium">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {result.rows.map((row, index) => (
                  <tr key={`${row.row}-${index}`}>
                    <td className="px-3 py-2 text-xs text-muted-foreground">
                      {row.row}
                    </td>
                    <td className="px-3 py-2">
                      <p className="text-xs font-medium text-foreground">
                        {row.rawSku || "—"}
                      </p>
                      <p className="max-w-[220px] truncate text-[11px] text-muted-foreground">
                        {row.rawName || "—"}
                      </p>
                    </td>
                    <td className="px-3 py-2">
                      <p className="max-w-[220px] truncate text-xs">
                        {row.productName
                          ? row.productName.ar || row.productName.en
                          : "—"}
                      </p>
                      {row.variantId && (
                        <p className="text-[10px] text-muted-foreground">متغير</p>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs tabular-nums">
                      {row.oldPrice !== null && row.newPrice !== null ? (
                        <span>
                          {formatNumber(row.oldPrice)}
                          {row.oldPrice !== row.newPrice && (
                            <span className="text-brand-700">
                              {" → "}
                              {formatNumber(row.newPrice)}
                            </span>
                          )}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs tabular-nums">
                      {row.oldStock !== null && row.newStock !== null ? (
                        <span>
                          {formatNumber(row.oldStock)}
                          {row.oldStock !== row.newStock && (
                            <span className="text-brand-700">
                              {" → "}
                              {formatNumber(row.newStock)}
                            </span>
                          )}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium",
                          STATUS_STYLES[row.status],
                        )}
                      >
                        {STATUS_LABELS[row.status]}
                      </span>
                      {row.message && (
                        <p className="mt-0.5 max-w-[200px] text-[10px] text-muted-foreground">
                          {row.message}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-border/70 bg-white/60 p-5 text-sm text-muted-foreground">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-brand-deep">أعمدة الملف المدعومة</h3>
          <a
            href="/templates/product-import-template.csv"
            download
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-medium text-brand-700 transition-colors hover:border-brand-400"
          >
            <Upload className="size-3.5" />
            تحميل نموذج CSV
          </a>
        </div>
        <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
          <li>• الكود / SKU (الأفضل للمطابقة)</li>
          <li>• الاسم / Name</li>
          <li>• السعر / Price</li>
          <li>• الكمية / Stock</li>
          <li>• الوصف المختصر / Short description</li>
          <li>• الوصف / Description</li>
          <li>• حد التنبيه / Low stock threshold</li>
          <li>• العلامة والقسم (اختياري)</li>
        </ul>
      </div>
    </div>
  );
}
