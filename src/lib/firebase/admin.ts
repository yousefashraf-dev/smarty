import "server-only";

import {
  cert,
  getApp,
  getApps,
  initializeApp,
  type App,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";
import { serverEnv } from "@/lib/env";

interface AdminGlobal {
  __smartyAdminApp?: App;
}

const globalForAdmin = globalThis as unknown as AdminGlobal;

function usingEmulators(): boolean {
  return Boolean(
    process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST,
  );
}

function emulatorProjectId(): string {
  return (
    process.env.FIREBASE_PROJECT_ID ??
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ??
    "demo-smarty"
  );
}

function createAdminApp(): App {
  if (getApps().length > 0) {
    return getApp();
  }

  if (usingEmulators()) {
    return initializeApp({
      projectId: emulatorProjectId(),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || undefined,
    });
  }

  return initializeApp({
    credential: cert({
      projectId: serverEnv.firebaseProjectId,
      clientEmail: serverEnv.firebaseClientEmail,
      privateKey: serverEnv.firebasePrivateKey,
    }),
    projectId: serverEnv.firebaseProjectId,
    storageBucket: serverEnv.firebaseStorageBucket || undefined,
  });
}

/** Singleton Admin app — safe for hot reload and serverless cold starts. */
export function getAdminApp(): App {
  if (!globalForAdmin.__smartyAdminApp) {
    globalForAdmin.__smartyAdminApp = createAdminApp();
  }
  return globalForAdmin.__smartyAdminApp;
}

export function getAdminDb(): Firestore {
  return getFirestore(getAdminApp());
}

export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

export function getAdminStorage(): Storage {
  return getStorage(getAdminApp());
}
