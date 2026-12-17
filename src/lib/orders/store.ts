import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { Timestamp } from "firebase-admin/firestore";
import { INSTALLATION_FEE_PERCENT } from "@/lib/constants";
import { getAdminDb } from "@/lib/firebase/admin";
import { getSiteSettings } from "@/lib/settings/store";
import { listProducts } from "@/lib/products/store";
import { getTaxonomy } from "@/lib/taxonomy/store";
import { computePrice, computeVariantPrice, roundMoney } from "@/lib/pricing";
import type { CreateOrderInput } from "@/schemas/order";
import type {
  FirestoreTimestamp,
  Order,
  OrderItem,
  OrderStatus,
  Product,
} from "@/types/models";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "orders.json");
const COLLECTION = "orders";
const COUNTER_DOC = "counters/orders";
const FALLBACK_IMAGE = "/images/seed/products/switch-1.svg";

let cachedFileMode: boolean | null =
  process.env.SMARTY_ORDER_STORE === "file" ? true : null;

export class OrderError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "OrderError";
    this.status = status;
  }
}

function nowTimestamp(): FirestoreTimestamp {
  return { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 };
}

function normalizeTimestamp(value: unknown): FirestoreTimestamp {
  if (typeof value === "string") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return { seconds: Math.floor(parsed.getTime() / 1000), nanoseconds: 0 };
    }
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const seconds =
      typeof record.seconds === "number"
        ? record.seconds
        : typeof record._seconds === "number"
          ? record._seconds
          : 0;
    const nanoseconds =
      typeof record.nanoseconds === "number"
        ? record.nanoseconds
        : typeof record._nanoseconds === "number"
          ? record._nanoseconds
          : 0;
    return { seconds, nanoseconds };
  }
  return { seconds: 0, nanoseconds: 0 };
}

function serializeOrder(raw: Record<string, unknown>): Order {
  const history = Array.isArray(raw.statusHistory)
    ? raw.statusHistory.map((entry) => {
        const item = (entry ?? {}) as Record<string, unknown>;
        return {
          status: item.status as OrderStatus,
          at: normalizeTimestamp(item.at),
          byUid: typeof item.byUid === "string" ? item.byUid : null,
          byEmail: typeof item.byEmail === "string" ? item.byEmail : null,
          note: typeof item.note === "string" ? item.note : null,
        };
      })
    : [];

  return {
    ...(raw as unknown as Order),
    statusHistory: history,
    stockAdjustedAt: raw.stockAdjustedAt
      ? normalizeTimestamp(raw.stockAdjustedAt)
      : null,
    createdAt: normalizeTimestamp(raw.createdAt),
    updatedAt: normalizeTimestamp(raw.updatedAt),
  };
}

function firestoreUnavailable(error: unknown): boolean {
  const code = String((error as { code?: unknown })?.code ?? "");
  const message = error instanceof Error ? error.message : String(error);
  return (
    ["7", "14", "16", "SERVICE_DISABLED", "PERMISSION_DENIED", "UNAVAILABLE", "UNAUTHENTICATED"].includes(
      code,
    ) ||
    /not configured|permission|service disabled|unavailable/i.test(message)
  );
}

async function shouldUseFileStore(): Promise<boolean> {
  if (cachedFileMode !== null) return cachedFileMode;
  try {
    await getAdminDb().collection(COLLECTION).limit(1).get();
    cachedFileMode = false;
  } catch (error) {
    if (!firestoreUnavailable(error)) throw error;
    cachedFileMode = true;
  }
  return cachedFileMode;
}

async function readFileOrders(): Promise<Order[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return [];
  }
}

async function writeFileOrders(items: Order[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temp = `${DATA_FILE}.tmp`;
  await fs.writeFile(temp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(temp, DATA_FILE);
}

function describeSelection(
  product: Product,
  inputOptions: Array<{ groupKey: string; valueId: string }>,
): {
  options: OrderItem["options"];
  priceDelta: number;
  skuSuffix: string;
} {
  const groups = product.optionGroups ?? [];
  const options: OrderItem["options"] = [];
  let priceDelta = 0;
  let skuSuffix = "";

  for (const selected of inputOptions) {
    const group = groups.find((item) => item.key === selected.groupKey);
    if (!group) {
      throw new OrderError("اختيار غير متاح لهذا المنتج.");
    }
    const value = group.values.find(
      (item) => item.id === selected.valueId && item.active,
    );
    if (!value) {
      throw new OrderError("اختيار غير متاح لهذا المنتج.");
    }
    options.push({
      groupKey: group.key,
      groupLabel: group.label,
      valueId: value.id,
      valueLabel: value.label,
    });
    priceDelta += value.priceDelta;
    const suffix = value.skuSuffix.trim();
    if (suffix) skuSuffix = skuSuffix ? `${skuSuffix}-${suffix}` : suffix;
  }

  return { options, priceDelta: roundMoney(priceDelta), skuSuffix };
}

function primaryImage(product: Product, variantId: string | null): string {
  const sorted = [...product.images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
    return a.order - b.order;
  });
  if (variantId) {
    const variantImage = sorted.find((image) => image.variantId === variantId);
    if (variantImage) return variantImage.url;
  }
  const base = sorted.find((image) => !image.variantId) ?? sorted[0];
  return base?.url || FALLBACK_IMAGE;
}

async function buildOrderItems(
  input: CreateOrderInput,
): Promise<{
  items: OrderItem[];
  subtotal: number;
  discountTotal: number;
  currency: string;
}> {
  const [products, taxonomy, settings] = await Promise.all([
    listProducts(),
    getTaxonomy(),
    getSiteSettings(),
  ]);
  const productById = new Map(products.map((product) => [product.id, product]));
  const brandById = new Map(taxonomy.brands.map((brand) => [brand.id, brand]));
  const currency = settings.currencyCode || "EGP";

  const items: OrderItem[] = [];
  let originalSubtotal = 0;

  for (const line of input.items) {
    const product = productById.get(line.productId);
    if (!product || !product.active || product.archived) {
      throw new OrderError("أحد المنتجات في السلة غير متاح حاليًا.");
    }

    let variant = null;
    if (product.hasVariants) {
      variant =
        product.variants.find(
          (item) => item.id === line.variantId && item.active,
        ) ?? null;
      if (!variant) {
        throw new OrderError("اللون أو النوع المختار غير متاح حاليًا.");
      }
    } else if (line.variantId) {
      throw new OrderError("خيار المنتج غير صحيح.");
    }

    const base = variant
      ? computeVariantPrice(
          product.price,
          variant.priceOverride,
          product.discount,
        )
      : computePrice(product.price, product.discount);

    const chosen = describeSelection(product, line.options);
    const unitPrice = roundMoney(Math.max(0, base.finalPrice + chosen.priceDelta));
    const originalUnitPrice = roundMoney(
      Math.max(0, base.originalPrice + chosen.priceDelta),
    );

    if (product.trackInventory) {
      const available = Math.max(0, Math.trunc(variant ? variant.stock : product.stock));
      if (line.quantity > available) {
        throw new OrderError(
          `الكمية المطلوبة من "${product.name.ar || product.name.en}" غير متوفرة.`,
        );
      }
    }

    const lineTotal = roundMoney(unitPrice * line.quantity);
    originalSubtotal += roundMoney(originalUnitPrice * line.quantity);
    const brand = brandById.get(product.brandId);

    items.push({
      productId: product.id,
      variantId: variant?.id ?? null,
      slug: product.slug,
      name: product.name,
      brandName: brand?.name ?? { ar: "", en: "" },
      color: variant
        ? { name: variant.name, hex: variant.hex }
        : null,
      options: chosen.options,
      sku: `${variant?.sku ?? product.baseSku}${
        chosen.skuSuffix ? `-${chosen.skuSuffix}` : ""
      }`,
      image: primaryImage(product, variant?.id ?? null),
      unitPrice,
      originalUnitPrice,
      quantity: line.quantity,
      lineTotal,
    });
  }

  const subtotal = roundMoney(
    items.reduce((total, item) => total + item.lineTotal, 0),
  );
  const discountTotal = roundMoney(
    Math.max(0, originalSubtotal - subtotal),
  );

  return { items, subtotal, discountTotal, currency };
}

function buildWhatsappMessage(
  locale: "ar" | "en",
  orderNumber: string,
  customerName: string,
  total: number,
  currency: string,
): string {
  const currencyLabel =
    locale === "ar" && currency === "EGP" ? "ج.م" : currency;
  const formattedTotal = `${total.toLocaleString("en-EG", {
    maximumFractionDigits: 2,
  })} ${currencyLabel}`;
  return locale === "ar"
    ? [
        "مرحباً سمارتي 👋",
        `عايز أأكد أوردر رقم ${orderNumber}`,
        `الاسم: ${customerName}`,
        `الإجمالي: ${formattedTotal}`,
      ].join("\n")
    : [
        "Hello Smarty 👋",
        `I'd like to confirm order ${orderNumber}`,
        `Name: ${customerName}`,
        `Total: ${formattedTotal}`,
      ].join("\n");
}

function nextOrderNumberFromExisting(orders: Order[]): string {
  const year = new Date().getFullYear();
  let max = 0;
  for (const order of orders) {
    const match = /^SM-\d{4}-(\d+)$/.exec(order.orderNumber ?? "");
    const value = match ? Number(match[1]) : 0;
    if (Number.isFinite(value) && value > max) max = value;
  }
  return `SM-${year}-${String(max + 1).padStart(6, "0")}`;
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  if (input.honeypot) {
    throw new OrderError("طلب غير صالح.");
  }

  const { items, subtotal, discountTotal, currency } =
    await buildOrderItems(input);
  const settings = await getSiteSettings();
  const installationFee = input.withInstallation
    ? roundMoney((subtotal * INSTALLATION_FEE_PERCENT) / 100)
    : 0;
  const deliveryFee = 0;
  const grandTotal = roundMoney(subtotal + installationFee + deliveryFee);
  const locale = input.locale;
  const customerName = input.customer.fullName;

  if (await shouldUseFileStore()) {
    const orders = await readFileOrders();
    const orderNumber = nextOrderNumberFromExisting(orders);
    const stamp = nowTimestamp();
    const order: Order = {
      id: `order-${Date.now()}-${randomBytes(3).toString("hex")}`,
      orderNumber,
      status: "new",
      customer: {
        ...input.customer,
        phoneNormalized: input.customer.phone,
      },
      items,
      subtotal,
      discountTotal,
      withInstallation: input.withInstallation,
      installationFee,
      deliveryFee,
      deliveryFeeNote:
        settings.delivery.mode === "whatsapp" ? settings.delivery.note : null,
      grandTotal,
      currency,
      locale,
      notes: input.customer.notes,
      internalNotes: "",
      whatsappMessage: buildWhatsappMessage(
        locale,
        orderNumber,
        customerName,
        grandTotal,
        currency,
      ),
      statusHistory: [
        {
          status: "new",
          at: stamp,
          byUid: null,
          byEmail: null,
          note: null,
        },
      ],
      stockAdjustedAt: null,
      createdAt: stamp,
      updatedAt: stamp,
    };
    await writeFileOrders([order, ...orders]);
    return order;
  }

  const db = getAdminDb();
  const orderRef = db.collection(COLLECTION).doc();
  const counterRef = db.doc(COUNTER_DOC);
  const now = Timestamp.now();
  let orderNumber = "";

  await db.runTransaction(async (transaction) => {
    const counterSnap = await transaction.get(counterRef);
    const currentValue = counterSnap.data()?.value;
    const current = typeof currentValue === "number" ? currentValue : 0;
    const next = current + 1;
    orderNumber = `SM-${new Date().getFullYear()}-${String(next).padStart(6, "0")}`;

    const whatsappMessage = buildWhatsappMessage(
      locale,
      orderNumber,
      customerName,
      grandTotal,
      currency,
    );

    transaction.set(
      counterRef,
      { value: next, updatedAt: now },
      { merge: true },
    );
    transaction.set(orderRef, {
      orderNumber,
      status: "new" satisfies OrderStatus,
      customer: {
        ...input.customer,
        phoneNormalized: input.customer.phone,
      },
      items,
      subtotal,
      discountTotal,
      withInstallation: input.withInstallation,
      installationFee,
      deliveryFee,
      deliveryFeeNote:
        settings.delivery.mode === "whatsapp" ? settings.delivery.note : null,
      grandTotal,
      currency,
      locale,
      notes: input.customer.notes,
      internalNotes: "",
      whatsappMessage,
      statusHistory: [
        {
          status: "new",
          at: now,
          byUid: null,
          byEmail: null,
          note: null,
        },
      ],
      stockAdjustedAt: null,
      createdAt: now,
      updatedAt: now,
    });
  });

  const snapshot = await orderRef.get();
  const data = snapshot.data() ?? {};
  return serializeOrder({ id: orderRef.id, ...data });
}

export async function listOrders(): Promise<Order[]> {
  if (await shouldUseFileStore()) {
    const orders = await readFileOrders();
    return [...orders].sort(
      (a, b) => b.createdAt.seconds - a.createdAt.seconds,
    );
  }

  const snap = await getAdminDb()
    .collection(COLLECTION)
    .orderBy("createdAt", "desc")
    .limit(500)
    .get();

  return snap.docs
    .map((doc) => serializeOrder({ id: doc.id, ...doc.data() }))
    .sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
}

export async function getOrder(id: string): Promise<Order | null> {
  if (await shouldUseFileStore()) {
    return (await readFileOrders()).find((order) => order.id === id) ?? null;
  }

  const snap = await getAdminDb().collection(COLLECTION).doc(id).get();
  if (!snap.exists) return null;
  return serializeOrder({ id: snap.id, ...snap.data() });
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  note: string | null = null,
): Promise<Order | null> {
  if (await shouldUseFileStore()) {
    const orders = await readFileOrders();
    const index = orders.findIndex((order) => order.id === id);
    if (index === -1) return null;
    const stamp = nowTimestamp();
    const existing = orders[index]!;
    const updated: Order = {
      ...existing,
      status,
      statusHistory: [
        ...(existing.statusHistory ?? []),
        {
          status,
          at: stamp,
          byUid: null,
          byEmail: "dashboard",
          note,
        },
      ],
      updatedAt: stamp,
    };
    orders[index] = updated;
    await writeFileOrders(orders);
    return updated;
  }

  const db = getAdminDb();
  const ref = db.collection(COLLECTION).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return null;

  const data = snap.data() as Record<string, unknown>;
  const now = Timestamp.now();
  const existingHistory = Array.isArray(data.statusHistory)
    ? (data.statusHistory as Array<Record<string, unknown>>)
    : [];
  const nextHistory = [
    ...existingHistory,
    {
      status,
      at: now,
      byUid: null,
      byEmail: "dashboard",
      note,
    },
  ];

  await ref.update({
    status,
    statusHistory: nextHistory,
    updatedAt: now,
  });

  return serializeOrder({
    id,
    ...data,
    status,
    statusHistory: nextHistory,
    updatedAt: now,
  });
}

export async function deleteOrder(id: string): Promise<boolean> {
  if (await shouldUseFileStore()) {
    const orders = await readFileOrders();
    const next = orders.filter((order) => order.id !== id);
    if (next.length === orders.length) return false;
    await writeFileOrders(next);
    return true;
  }

  const ref = getAdminDb().collection(COLLECTION).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return false;
  await ref.delete();
  return true;
}
