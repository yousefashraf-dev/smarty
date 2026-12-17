/**
 * Shared domain types for Smarty.
 *
 * Timestamps use a structural shape compatible with both the Firebase client
 * SDK `Timestamp` and the Admin SDK `Timestamp`, so these types can safely be
 * imported from server and client code alike.
 */

export interface FirestoreTimestamp {
  seconds: number;
  nanoseconds: number;
}

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface SeoFields {
  title: LocalizedText;
  description: LocalizedText;
  ogImage?: string | null;
}

export interface ImageAsset {
  url: string;
  publicId?: string | null;
  alt: LocalizedText;
  width?: number | null;
  height?: number | null;
}

export interface ProductImage extends ImageAsset {
  id: string;
  order: number;
  isPrimary: boolean;
  /** When set, the image only shows for this variant (color). */
  variantId?: string | null;
}

export type DiscountType = "none" | "percentage" | "fixed";

export interface Discount {
  type: DiscountType;
  /** Percentage (0-100) or fixed EGP amount, depending on `type`. */
  value: number;
  startsAt?: FirestoreTimestamp | null;
  endsAt?: FirestoreTimestamp | null;
}

export interface ProductVariant {
  id: string;
  name: LocalizedText;
  hex: string;
  sku: string;
  stock: number;
  priceOverride: number | null;
  images: ProductImage[];
  active: boolean;
  order: number;
}

export interface ProductSpec {
  id: string;
  label: LocalizedText;
  value: LocalizedText;
  order: number;
  /** Optional spec group, e.g. Power / Network / Dimensions. */
  group?: LocalizedText | null;
}

export interface ProductOptionValue {
  id: string;
  label: LocalizedText;
  /** Added to the selected variant/base price. */
  priceDelta: number;
  /** Appended to the SKU, e.g. WIFI / FLAT-3. */
  skuSuffix: string;
  active: boolean;
  order: number;
  metadata?: {
    deviceType?: "switch" | "sensor" | null;
    protocol?: "wifi" | "zigbee" | null;
    mounting?: "flat" | "concealed" | null;
    gangs?: number | null;
  } | null;
}

export interface ProductOptionGroup {
  id: string;
  /** Stable key used by the configurator: device-type / protocol / mounting / gangs. */
  key: string;
  label: LocalizedText;
  required: boolean;
  order: number;
  values: ProductOptionValue[];
}

export interface ProductHighlight {
  id: string;
  text: LocalizedText;
  order: number;
}

export interface ProductApplication {
  id: string;
  text: LocalizedText;
  order: number;
}

export interface ProductFeatureSection {
  id: string;
  title: LocalizedText;
  body: LocalizedText;
  image?: ImageAsset | null;
  order: number;
}

export interface ProductFaq {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
  order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  categoryId: string;
  brandId: string;
  tagIds: string[];

  images: ProductImage[];
  hasVariants: boolean;
  variants: ProductVariant[];
  specs: ProductSpec[];
  optionGroups?: ProductOptionGroup[];
  highlights?: ProductHighlight[];
  applications?: ProductApplication[];
  featureSections?: ProductFeatureSection[];
  howItWorks?: LocalizedText | null;
  installationTips?: LocalizedText | null;
  faqs?: ProductFaq[];

  whatsInBox: LocalizedText;
  warranty: LocalizedText;
  baseSku: string;

  price: number;
  discount: Discount;
  currency: string;

  stock: number;
  lowStockThreshold: number;
  trackInventory: boolean;

  active: boolean;
  featured: boolean;
  newArrival: boolean;
  archived: boolean;

  seo: SeoFields;

  /** Derived server-side — never trust client values. */
  finalPrice: number;
  totalStock: number;
  inStock: boolean;
  onSale: boolean;
  nameNormalized: string;
  searchKeywords: string[];

  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  image: ImageAsset | null;
  icon: string | null;
  parentId: string | null;
  order: number;
  active: boolean;
  seo: SeoFields;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export interface Brand {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  logo: ImageAsset | null;
  website: string;
  order: number;
  active: boolean;
  seo: SeoFields;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export type TagType = "protocol" | "general";

export interface Tag {
  id: string;
  slug: string;
  name: LocalizedText;
  type: TagType;
  order: number;
  active: boolean;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export interface PartnerLogo {
  id: string;
  name: LocalizedText;
  logoUrl: string;
  publicId?: string | null;
  link: string;
  order: number;
  active: boolean;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export type BannerType = "hero" | "promo";

export interface Banner {
  id: string;
  type: BannerType;
  eyebrow: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  image: ImageAsset | null;
  ctaLabel: LocalizedText;
  ctaHref: string;
  order: number;
  active: boolean;
  startsAt?: FirestoreTimestamp | null;
  endsAt?: FirestoreTimestamp | null;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export type OrderStatus =
  | "new"
  | "contacted"
  | "confirmed"
  | "paid"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderStatusEntry {
  status: OrderStatus;
  at: FirestoreTimestamp;
  byUid: string | null;
  byEmail: string | null;
  note: string | null;
}

export interface CustomerInfo {
  fullName: string;
  phone: string;
  phoneNormalized: string;
  governorate: string;
  city: string;
  address: string;
  landmark: string;
  notes: string;
}

export interface OrderItemOption {
  groupKey: string;
  groupLabel: LocalizedText;
  valueId: string;
  valueLabel: LocalizedText;
}

export interface OrderItem {
  productId: string;
  variantId: string | null;
  slug: string;
  name: LocalizedText;
  brandName: LocalizedText;
  color: { name: LocalizedText; hex: string } | null;
  options: OrderItemOption[];
  sku: string;
  image: string;
  unitPrice: number;
  originalUnitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  discountTotal: number;
  withInstallation: boolean;
  installationFee: number;
  deliveryFee: number;
  deliveryFeeNote: LocalizedText | null;
  grandTotal: number;
  currency: string;
  locale: "ar" | "en";
  notes: string;
  internalNotes: string;
  whatsappMessage: string;
  statusHistory: OrderStatusEntry[];
  stockAdjustedAt: FirestoreTimestamp | null;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export type DeliveryMode =
  | "flat"
  | "byGovernorate"
  | "freeThreshold"
  | "whatsapp";

export interface DeliverySettings {
  mode: DeliveryMode;
  flatFee: number;
  freeThreshold: number | null;
  note: LocalizedText;
}

export interface SocialLinks {
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
}

export interface SiteSettings {
  storeName: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  whatsappNumber: string;
  phone: string;
  email: string;
  address: LocalizedText;
  hours: LocalizedText;
  social: SocialLinks;
  currencyCode: string;
  currencySymbol: LocalizedText;
  delivery: DeliverySettings;
  logo: ImageAsset | null;
  footerText: LocalizedText;
  seo: SeoFields;
  updatedAt?: FirestoreTimestamp;
}

export interface DeliveryZone {
  id: string;
  code: string;
  name: LocalizedText;
  fee: number;
  active: boolean;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export interface Counter {
  id: string;
  value: number;
  updatedAt: FirestoreTimestamp;
}

export type StockImportMode = "set" | "add";

export interface StockImportChange {
  row: number;
  rawSku: string;
  rawName: string;
  rawColor: string;
  productId: string;
  productName: LocalizedText;
  variantId: string | null;
  variantName: LocalizedText | null;
  oldQuantity: number;
  newQuantity: number;
  oldPrice: number | null;
  newPrice: number | null;
  applied: boolean;
}

export interface StockImportCounts {
  total: number;
  matched: number;
  unmatched: number;
  ambiguous: number;
  invalid: number;
  applied: number;
  skipped: number;
}

export interface StockImport {
  id: string;
  adminUid: string;
  adminEmail: string;
  fileName: string;
  mode: StockImportMode;
  updatePrices: boolean;
  counts: StockImportCounts;
  changes: StockImportChange[];
  revertedAt: FirestoreTimestamp | null;
  createdAt: FirestoreTimestamp;
}

export type ProfileRole = "admin" | "staff";

export interface Profile {
  uid: string;
  email: string;
  displayName: string;
  role: ProfileRole;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export interface Governorate {
  code: string;
  name: LocalizedText;
}
