import { clientEnv } from "@/lib/env";
import type {
  Governorate,
  OrderStatus,
  SiteSettings,
  SocialLinks,
} from "@/types/models";

export const SITE_NAME = { ar: "سمارتي", en: "Smarty" } as const;

export const SITE_NAV = [
  { key: "home", href: "/" },
  { key: "shop", href: "/shop" },
  { key: "experience", href: "/experience" },
  { key: "protocols", href: "/protocols" },
  { key: "installations", href: "/installations" },
  { key: "brands", href: "/brands" },
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
] as const;

export const FOOTER_HELP_LINKS = [
  { key: "shipping", href: "/shipping" },
  { key: "returns", href: "/returns" },
  { key: "protocols", href: "/protocols" },
  { key: "installations", href: "/installations" },
  { key: "privacy", href: "/privacy" },
  { key: "terms", href: "/terms" },
] as const;

export const ORDER_STATUS_VALUES = [
  "new",
  "contacted",
  "confirmed",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
] as const satisfies readonly OrderStatus[];

export const GOVERNORATES: readonly Governorate[] = [
  { code: "cairo", name: { ar: "القاهرة", en: "Cairo" } },
  { code: "giza", name: { ar: "الجيزة", en: "Giza" } },
  { code: "alexandria", name: { ar: "الإسكندرية", en: "Alexandria" } },
  { code: "dakahlia", name: { ar: "الدقهلية", en: "Dakahlia" } },
  { code: "red-sea", name: { ar: "البحر الأحمر", en: "Red Sea" } },
  { code: "beheira", name: { ar: "البحيرة", en: "Beheira" } },
  { code: "fayoum", name: { ar: "الفيوم", en: "Fayoum" } },
  { code: "gharbia", name: { ar: "الغربية", en: "Gharbia" } },
  { code: "ismailia", name: { ar: "الإسماعيلية", en: "Ismailia" } },
  { code: "menofia", name: { ar: "المنوفية", en: "Menofia" } },
  { code: "minya", name: { ar: "المنيا", en: "Minya" } },
  { code: "qalyubia", name: { ar: "القليوبية", en: "Qalyubia" } },
  { code: "new-valley", name: { ar: "الوادي الجديد", en: "New Valley" } },
  { code: "suez", name: { ar: "السويس", en: "Suez" } },
  { code: "aswan", name: { ar: "أسوان", en: "Aswan" } },
  { code: "assiut", name: { ar: "أسيوط", en: "Assiut" } },
  { code: "beni-suef", name: { ar: "بني سويف", en: "Beni Suef" } },
  { code: "port-said", name: { ar: "بورسعيد", en: "Port Said" } },
  { code: "damietta", name: { ar: "دمياط", en: "Damietta" } },
  { code: "sharkia", name: { ar: "الشرقية", en: "Sharkia" } },
  { code: "south-sinai", name: { ar: "جنوب سيناء", en: "South Sinai" } },
  { code: "kafr-el-sheikh", name: { ar: "كفر الشيخ", en: "Kafr El Sheikh" } },
  { code: "matrouh", name: { ar: "مطروح", en: "Matrouh" } },
  { code: "luxor", name: { ar: "الأقصر", en: "Luxor" } },
  { code: "qena", name: { ar: "قنا", en: "Qena" } },
  { code: "north-sinai", name: { ar: "شمال سيناء", en: "North Sinai" } },
  { code: "sohag", name: { ar: "سوهاج", en: "Sohag" } },
] as const;

export const GOVERNORATE_CODES = GOVERNORATES.map((item) => item.code) as [
  string,
  ...string[],
];

export const DEFAULT_SOCIAL: SocialLinks = {
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
};

export function getDefaultSiteSettings(): SiteSettings {
  return {
    storeName: { ar: SITE_NAME.ar, en: SITE_NAME.en },
    tagline: {
      ar: "بيتك أذكى",
      en: "A smarter home",
    },
    description: {
      ar: "مفاتيح وحساسات وإضاءة وتحكم، بضمان وتركيب.",
      en: "Smart switches, sensors and lighting, with warranty and installation.",
    },
    whatsappNumber: clientEnv.whatsappNumber,
    phone: "+20 12 85857090",
    email: "hello@smarty.eg",
    address: {
      ar: "القاهرة، مصر",
      en: "Cairo, Egypt",
    },
    hours: {
      ar: "السبت إلى الخميس، 10 صباحاً إلى 8 مساءً",
      en: "Sat to Thu, 10 am to 8 pm",
    },
    social: DEFAULT_SOCIAL,
    currencyCode: "EGP",
    currencySymbol: { ar: "ج.م", en: "EGP" },
    delivery: {
      mode: "whatsapp",
      flatFee: 0,
      freeThreshold: null,
      note: {
        ar: "يتم تأكيد مصاريف التوصيل عبر واتساب",
        en: "Delivery fee is confirmed via WhatsApp",
      },
    },
    logo: null,
    footerText: {
      ar: "سمارتي. بيتك أذكى.",
      en: "Smarty. A smarter home.",
    },
    seo: {
      title: {
        ar: "سمارتي | بيت أذكى",
        en: "Smarty | A smarter home",
      },
      description: {
        ar: "مفاتيح وحساسات وإضاءة ذكية لبيت أهدأ وأسهل.",
        en: "Smart switches, sensors and lighting for a calmer home.",
      },
      ogImage: null,
    },
  };
}

/** Installation is added to the cart total as a percentage. */
export const INSTALLATION_FEE_PERCENT = 15;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_COMPRESSION_MAX_WIDTH = 1600;
export const PRODUCTS_PER_PAGE = 12;
export const STORAGE_FOLDERS = [
  "products",
  "brands",
  "banners",
  "partners",
  "categories",
] as const;
