import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import { FieldValue } from "firebase-admin/firestore";
import { getDefaultSiteSettings } from "@/lib/constants";
import { getAdminDb } from "@/lib/firebase/admin";
import type { SiteSettings } from "@/types/models";
import type { SiteSettingsInput } from "@/schemas/settings";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "settings.json");
const DOC_PATH = ["siteSettings", "main"] as const;

let cachedFileMode: boolean | null =
  process.env.SMARTY_SETTINGS_STORE === "file" ? true : null;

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
    await getAdminDb().collection("siteSettings").limit(1).get();
    cachedFileMode = false;
  } catch (error) {
    if (!firestoreUnavailable(error)) throw error;
    cachedFileMode = true;
  }
  return cachedFileMode;
}

async function readFileSettings(): Promise<SiteSettings> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as SiteSettingsInput;
    return { ...getDefaultSiteSettings(), ...parsed };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return getDefaultSiteSettings();
  }
}

async function writeFileSettings(value: SiteSettingsInput): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temp = `${DATA_FILE}.tmp`;
  await fs.writeFile(temp, JSON.stringify(value, null, 2), "utf8");
  await fs.rename(temp, DATA_FILE);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (await shouldUseFileStore()) {
    return readFileSettings();
  }

  const snap = await getAdminDb().doc(DOC_PATH.join("/")).get();
  if (!snap.exists) return getDefaultSiteSettings();
  return {
    ...getDefaultSiteSettings(),
    ...(snap.data() as Partial<SiteSettings>),
  };
}

export async function saveSiteSettings(
  input: SiteSettingsInput,
): Promise<SiteSettings> {
  if (await shouldUseFileStore()) {
    await writeFileSettings(input);
    return { ...getDefaultSiteSettings(), ...input };
  }

  await getAdminDb()
    .doc(DOC_PATH.join("/"))
    .set({ ...input, updatedAt: FieldValue.serverTimestamp() }, { merge: true });

  return { ...getDefaultSiteSettings(), ...input };
}
