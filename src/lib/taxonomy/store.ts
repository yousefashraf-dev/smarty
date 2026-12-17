import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import { FieldValue } from "firebase-admin/firestore";
import { buildDemoCatalog } from "@/lib/catalog/demo";
import { getAdminDb } from "@/lib/firebase/admin";
import type { Brand, Category, Tag } from "@/types/models";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "taxonomy.json");

export interface Taxonomy {
  categories: Category[];
  brands: Brand[];
  tags: Tag[];
}

let cachedFileMode: boolean | null =
  process.env.SMARTY_TAXONOMY_STORE === "file" ? true : null;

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
    await getAdminDb().collection("categories").limit(1).get();
    cachedFileMode = false;
  } catch (error) {
    if (!firestoreUnavailable(error)) throw error;
    cachedFileMode = true;
  }
  return cachedFileMode;
}

async function readFileTaxonomy(): Promise<Taxonomy> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Taxonomy;
    return {
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
      brands: Array.isArray(parsed.brands) ? parsed.brands : [],
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    const demo = buildDemoCatalog();
    const seeded: Taxonomy = {
      categories: demo.categories,
      brands: demo.brands,
      tags: demo.tags,
    };
    try {
      await writeFileTaxonomy(seeded);
    } catch {
      // Read-only filesystem (e.g. serverless): serve the seeded taxonomy from memory.
    }
    return seeded;
  }
}

async function writeFileTaxonomy(value: Taxonomy): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temp = `${DATA_FILE}.tmp`;
  await fs.writeFile(temp, JSON.stringify(value, null, 2), "utf8");
  await fs.rename(temp, DATA_FILE);
}

function withId<T>(doc: {
  id: string;
  data: () => Record<string, unknown> | undefined;
}): T {
  return { id: doc.id, ...(doc.data() ?? {}) } as T;
}

export async function getTaxonomy(): Promise<Taxonomy> {
  if (await shouldUseFileStore()) {
    return readFileTaxonomy();
  }

  const [categoriesSnap, brandsSnap, tagsSnap] = await Promise.all([
    getAdminDb().collection("categories").get(),
    getAdminDb().collection("brands").get(),
    getAdminDb().collection("tags").get(),
  ]);

  return {
    categories: categoriesSnap.docs
      .map((doc) => withId<Category>(doc))
      .sort((a, b) => a.order - b.order),
    brands: brandsSnap.docs
      .map((doc) => withId<Brand>(doc))
      .sort((a, b) => a.order - b.order),
    tags: tagsSnap.docs
      .map((doc) => withId<Tag>(doc))
      .sort((a, b) => a.order - b.order),
  };
}

export async function saveTaxonomy(value: Taxonomy): Promise<Taxonomy> {
  if (await shouldUseFileStore()) {
    await writeFileTaxonomy(value);
    return value;
  }

  const db = getAdminDb();
  const batch = db.batch();
  const now = FieldValue.serverTimestamp();
  const collections: Array<[string, Array<{ id: string }>]> = [
    ["categories", value.categories],
    ["brands", value.brands],
    ["tags", value.tags],
  ];

  for (const [name, items] of collections) {
    const existing = await db.collection(name).get();
    for (const doc of existing.docs) {
      if (!items.some((item) => item.id === doc.id)) {
        batch.delete(doc.ref);
      }
    }
    for (const item of items) {
      const { id, ...rest } = item as { id: string } & Record<string, unknown>;
      batch.set(
        db.collection(name).doc(id),
        { ...rest, updatedAt: now },
        { merge: true },
      );
    }
  }

  await batch.commit();
  return value;
}
