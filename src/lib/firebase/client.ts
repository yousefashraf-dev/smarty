import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  connectAuthEmulator,
  getAuth,
  type Auth,
} from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from "firebase/firestore";
import {
  connectStorageEmulator,
  getStorage,
  type FirebaseStorage,
} from "firebase/storage";
import { clientEnv, isFirebaseClientConfigured } from "@/lib/env";

export interface FirebaseClient {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
}

let cachedClient: FirebaseClient | null = null;
let emulatorsConnected = false;

/**
 * Lazily initialised Firebase client SDK singleton.
 * Safe to call from client components only.
 */
export function getFirebaseClient(): FirebaseClient {
  if (cachedClient) return cachedClient;

  if (!isFirebaseClientConfigured) {
    throw new Error(
      "[smarty] Firebase client is not configured. Add the NEXT_PUBLIC_FIREBASE_* " +
        "variables to .env.local (see .env.example).",
    );
  }

  const app = getApps().length > 0 ? getApp() : initializeApp(clientEnv.firebase);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = getStorage(app);

  if (clientEnv.useFirebaseEmulator && !emulatorsConnected) {
    try {
      connectAuthEmulator(auth, "http://127.0.0.1:9099", {
        disableWarnings: true,
      });
      connectFirestoreEmulator(db, "127.0.0.1", 8080);
      connectStorageEmulator(storage, "127.0.0.1", 9199);
    } catch {
      // Emulators may already be connected during hot reload.
    }
    emulatorsConnected = true;
  }

  cachedClient = { app, auth, db, storage };
  return cachedClient;
}

export { isFirebaseClientConfigured };
