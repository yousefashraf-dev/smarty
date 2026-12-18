import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import { FieldValue } from "firebase-admin/firestore";
import { buildDemoCatalog } from "@/lib/catalog/demo";
import { getAdminDb } from "@/lib/firebase/admin";
import { buildProduct, deriveProductFields } from "@/lib/products/derive";
import type { ProductInput } from "@/schemas/product";
import { generateProductSku } from "@/lib/products/prepare";
import type { FirestoreTimestamp, Product } from "@/types/models";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "products.json");

let cachedFileMode: boolean | null =
  process.env.SMARTY_PRODUCT_STORE === "file" ? true : null;

function nowTimestamp(): FirestoreTimestamp {
  return { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 };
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
    await getAdminDb().collection("products").limit(1).get();
    cachedFileMode = false;
  } catch (error) {
    if (!firestoreUnavailable(error)) throw error;
    cachedFileMode = true;
  }
  return cachedFileMode;
}

async function readFileProducts(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    const seeded = buildDemoCatalog().products;
    try {
      await writeFileProducts(seeded);
    } catch {
      // Read-only filesystem (e.g. serverless): serve the seeded catalogue from memory.
    }
    return seeded;
  }
}

async function writeFileProducts(items: Product[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temp = `${DATA_FILE}.tmp`;
  await fs.writeFile(temp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(temp, DATA_FILE);
}

function withId(doc: {
  id: string;
  data: () => Record<string, unknown> | undefined;
}): Product {
  return { id: doc.id, ...(doc.data() ?? {}) } as Product;
}

export function toProductInput(product: Product): ProductInput {
  return {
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
    howItWorks: product.howItWorks ?? { ar: "", en: "" },
    installationTips: product.installationTips ?? { ar: "", en: "" },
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

export async function listProducts(): Promise<Product[]> {
  if (await shouldUseFileStore()) {
    const items = await readFileProducts();
    return [...items].sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
  }

  const snap = await getAdminDb()
    .collection("products")
    .orderBy("createdAt", "desc")
    .limit(1000)
    .get();
  return snap.docs.map(withId);
}

export async function getProduct(id: string): Promise<Product | null> {
  if (await shouldUseFileStore()) {
    return (await readFileProducts()).find((item) => item.id === id) ?? null;
  }

  const snap = await getAdminDb().collection("products").doc(id).get();
  return snap.exists
    ? withId(snap as unknown as { id: string; data: () => Record<string, unknown> })
    : null;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const id = `product-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const stamp = nowTimestamp();
  const product = buildProduct(input, id, stamp, stamp);

  if (await shouldUseFileStore()) {
    const items = await readFileProducts();
    await writeFileProducts([product, ...items]);
    return product;
  }

  const now = FieldValue.serverTimestamp();
  await getAdminDb().collection("products").doc(id).set({
    ...input,
    ...deriveProductFields(input),
    archived: false,
    createdAt: now,
    updatedAt: now,
  });
  return product;
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<Product> {
  const stamp = nowTimestamp();

  if (await shouldUseFileStore()) {
    const items = await readFileProducts();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) throw new Error("Product not found");
    const updated: Product = {
      ...items[index]!,
      ...input,
      ...deriveProductFields(input),
      updatedAt: stamp,
    };
    items[index] = updated;
    await writeFileProducts(items);
    return updated;
  }

  const ref = getAdminDb().collection("products").doc(id);
  const before = await ref.get();
  if (!before.exists) throw new Error("Product not found");
  await ref.set(
    {
      ...input,
      ...deriveProductFields(input),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
  return {
    ...withId(before as unknown as { id: string; data: () => Record<string, unknown> }),
    ...input,
    ...deriveProductFields(input),
    updatedAt: stamp,
  };
}

export async function patchProduct(
  id: string,
  patch: Partial<ProductInput>,
): Promise<Product> {
  const before = await getProduct(id);
  if (!before) throw new Error("Product not found");
  return updateProduct(id, { ...toProductInput(before), ...patch });
}

export async function deleteProduct(id: string): Promise<Product | null> {
  if (await shouldUseFileStore()) {
    const items = await readFileProducts();
    const removed = items.find((item) => item.id === id) ?? null;
    await writeFileProducts(items.filter((item) => item.id !== id));
    return removed;
  }

  const ref = getAdminDb().collection("products").doc(id);
  const before = await ref.get();
  if (!before.exists) return null;
  await ref.delete();
  return withId(
    before as unknown as { id: string; data: () => Record<string, unknown> },
  );
}

export async function duplicateProduct(id: string): Promise<Product> {
  const source = await getProduct(id);
  if (!source) throw new Error("Product not found");
  const input = toProductInput(source);
  const baseSku = generateProductSku();
  return createProduct({
    ...input,
    slug: `${input.slug}-copy-${Math.random().toString(36).slice(2, 5)}`,
    name: {
      ar: `${input.name.ar} (نسخة)`,
      en: `${input.name.en} (copy)`,
    },
    baseSku,
    variants: input.variants.map((variant, index) => ({
      ...variant,
      sku: `${baseSku}-V${index + 1}`,
    })),
    active: false,
  });
}
