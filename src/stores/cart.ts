"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LocalizedText } from "@/types/models";

export interface CartColor {
  name: LocalizedText;
  hex: string;
}

export interface CartOption {
  groupKey: string;
  groupLabel: LocalizedText;
  valueId: string;
  valueLabel: LocalizedText;
  priceDelta: number;
  skuSuffix: string;
}

export interface CartLine {
  /** Stable identity: productId + variantId. */
  key: string;
  productId: string;
  variantId: string | null;
  slug: string;
  name: LocalizedText;
  brandName: LocalizedText;
  image: string;
  color: CartColor | null;
  sku: string;
  unitPrice: number;
  originalUnitPrice: number;
  quantity: number;
  maxQuantity: number;
  options?: CartOption[];
}

export type NewCartLine = Omit<CartLine, "key">;

interface CartState {
  lines: CartLine[];
  addLine: (line: NewCartLine) => string;
  updateQuantity: (key: string, quantity: number) => void;
  removeLine: (key: string) => void;
  clear: () => void;
  replaceLines: (lines: CartLine[]) => void;
}

export function cartLineKey(
  productId: string,
  variantId: string | null,
  options: CartOption[] = [],
): string {
  const optionsKey = options
    .map((option) => `${option.groupKey}:${option.valueId}`)
    .sort()
    .join("|");
  return `${productId}::${variantId ?? "base"}::${optionsKey}`;
}

function clampQuantity(quantity: number, maxQuantity: number): number {
  const max = Math.max(0, Math.trunc(maxQuantity));
  const min = Math.min(1, max);
  return Math.min(Math.max(Math.trunc(quantity), min), max);
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],

      addLine: (line) => {
        const options = line.options ?? [];
        const key = cartLineKey(line.productId, line.variantId, options);

        set((state) => {
          const existing = state.lines.find((item) => item.key === key);

          if (existing) {
            return {
              lines: state.lines.map((item) =>
                item.key === key
                  ? {
                      ...item,
                      quantity: clampQuantity(
                        item.quantity + line.quantity,
                        line.maxQuantity,
                      ),
                      maxQuantity: line.maxQuantity,
                      unitPrice: line.unitPrice,
                      originalUnitPrice: line.originalUnitPrice,
                      options,
                    }
                  : item,
              ),
            };
          }

          return {
            lines: [
              ...state.lines,
              {
                ...line,
                options,
                key,
                quantity: clampQuantity(line.quantity, line.maxQuantity),
              },
            ],
          };
        });

        return key;
      },

      updateQuantity: (key, quantity) =>
        set((state) => ({
          lines: state.lines.map((line) =>
            line.key === key
              ? {
                  ...line,
                  quantity: clampQuantity(quantity, line.maxQuantity),
                }
              : line,
          ),
        })),

      removeLine: (key) =>
        set((state) => ({
          lines: state.lines.filter((line) => line.key !== key),
        })),

      clear: () => set({ lines: [] }),

      replaceLines: (lines) => set({ lines }),
    }),
    {
      name: "smarty-cart",
      version: 1,
      partialize: (state) => ({ lines: state.lines }),
    },
  ),
);

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce(
    (total, line) => total + line.unitPrice * line.quantity,
    0,
  );
}

export function cartOptionLabel(
  option: CartOption,
  locale: "ar" | "en",
): string {
  return option.valueLabel[locale] || option.valueLabel.en;
}

export function cartSavings(lines: CartLine[]): number {
  return lines.reduce(
    (total, line) =>
      total + Math.max(0, line.originalUnitPrice - line.unitPrice) * line.quantity,
    0,
  );
}
