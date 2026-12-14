import { clientEnv } from "@/lib/env";

/** International format, digits only — e.g. 201285857090. */
export const DEFAULT_WHATSAPP_NUMBER = "201285857090";

/** Human friendly display value used across the storefront. */
export const WHATSAPP_DISPLAY = "+20 12 85857090";

export function whatsappNumber(value?: string | null): string {
  const raw = (value ?? clientEnv.whatsappNumber ?? DEFAULT_WHATSAPP_NUMBER).replace(
    /[^\d]/g,
    "",
  );
  return raw.length > 0 ? raw : DEFAULT_WHATSAPP_NUMBER;
}

export function whatsappHref(message: string, value?: string | null): string {
  return `https://wa.me/${whatsappNumber(value)}?text=${encodeURIComponent(message)}`;
}

export function telHref(value: string): string {
  return `tel:+${value.replace(/[^\d]/g, "")}`;
}
