import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import { FieldValue } from "firebase-admin/firestore";
import { demoBanners } from "@/lib/catalog/demo";
import { getAdminDb } from "@/lib/firebase/admin";
import type { BannerInput } from "@/schemas/content";
import type { Banner } from "@/types/models";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "banners.json");

let cachedFileMode: boolean | null =
  process.env.SMARTY_BANNER_STORE === "file" ? true : null;

function nowTimestamp() {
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
    await getAdminDb().collection("banners").limit(1).get();
    cachedFileMode = false;
  } catch (error) {
    if (!firestoreUnavailable(error)) throw error;
    cachedFileMode = true;
  }
  return cachedFileMode;
}

async function readFileBanners(): Promise<Banner[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Banner[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    const seeded = demoBanners();
    try {
      await writeFileBanners(seeded);
    } catch {
      // Read-only filesystem (e.g. serverless): serve the seeded banners from memory.
    }
    return seeded;
  }
}

async function writeFileBanners(items: Banner[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temp = `${DATA_FILE}.tmp`;
  await fs.writeFile(temp, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(temp, DATA_FILE);
}

function withId(doc: {
  id: string;
  data: () => Record<string, unknown> | undefined;
}): Banner {
  return { id: doc.id, ...(doc.data() ?? {}) } as Banner;
}

export async function listBanners(): Promise<Banner[]> {
  if (await shouldUseFileStore()) {
    const items = await readFileBanners();
    return items.sort((a, b) => a.order - b.order);
  }

  const snap = await getAdminDb()
    .collection("banners")
    .orderBy("order", "asc")
    .get();
  return snap.docs.map(withId);
}

export async function getBanner(id: string): Promise<Banner | null> {
  if (await shouldUseFileStore()) {
    return (await readFileBanners()).find((item) => item.id === id) ?? null;
  }

  const snap = await getAdminDb().collection("banners").doc(id).get();
  return snap.exists ? withId(snap as unknown as { id: string; data: () => Record<string, unknown> }) : null;
}

export async function createBanner(input: BannerInput): Promise<Banner> {
  if (await shouldUseFileStore()) {
    const items = await readFileBanners();
    const banner: Banner = {
      ...input,
      id: `banner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: nowTimestamp(),
      updatedAt: nowTimestamp(),
    };
    await writeFileBanners([...items, banner]);
    return banner;
  }

  const now = FieldValue.serverTimestamp();
  const ref = await getAdminDb().collection("banners").add({
    ...input,
    createdAt: now,
    updatedAt: now,
  });
  const stamp = nowTimestamp();
  return { ...input, id: ref.id, createdAt: stamp, updatedAt: stamp };
}

export async function updateBanner(
  id: string,
  patch: Partial<BannerInput>,
): Promise<Banner> {
  if (await shouldUseFileStore()) {
    const items = await readFileBanners();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) throw new Error("Banner not found");
    const updated: Banner = {
      ...items[index]!,
      ...patch,
      updatedAt: nowTimestamp(),
    };
    items[index] = updated;
    await writeFileBanners(items);
    return updated;
  }

  const ref = getAdminDb().collection("banners").doc(id);
  const before = await ref.get();
  if (!before.exists) throw new Error("Banner not found");
  await ref.set(
    { ...patch, updatedAt: FieldValue.serverTimestamp() },
    { merge: true },
  );
  const stamp = nowTimestamp();
  return {
    ...withId(before as unknown as { id: string; data: () => Record<string, unknown> }),
    ...patch,
    updatedAt: stamp,
  };
}

export async function deleteBanner(id: string): Promise<Banner | null> {
  if (await shouldUseFileStore()) {
    const items = await readFileBanners();
    const removed = items.find((item) => item.id === id) ?? null;
    await writeFileBanners(items.filter((item) => item.id !== id));
    return removed;
  }

  const ref = getAdminDb().collection("banners").doc(id);
  const before = await ref.get();
  if (!before.exists) return null;
  await ref.delete();
  return withId(
    before as unknown as { id: string; data: () => Record<string, unknown> },
  );
}
