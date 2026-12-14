import { config } from "dotenv";
import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

interface ParsedArgs {
  email?: string;
  uid?: string;
}

function parseArgs(argv: string[]): ParsedArgs {
  const parsed: ParsedArgs = {};

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--email" || arg === "-e") {
      parsed.email = argv[index + 1];
      index += 1;
    } else if (arg === "--uid" || arg === "-u") {
      parsed.uid = argv[index + 1];
      index += 1;
    }
  }

  return parsed;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function init() {
  if (getApps().length > 0) return getApp();

  const emulator = Boolean(
    process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST,
  );

  if (emulator) {
    return initializeApp({
      projectId:
        process.env.FIREBASE_PROJECT_ID ??
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ??
        "demo-smarty",
    });
  }

  const projectId = required("FIREBASE_PROJECT_ID");
  const clientEmail = required("FIREBASE_CLIENT_EMAIL");
  let privateKey = required("FIREBASE_PRIVATE_KEY");
    // Remove any carriage returns
    privateKey = privateKey.replace(/\r/g, "");
    // Ensure \\n escapes are converted to actual newlines
    privateKey = privateKey.replace(/\\n/g, "\n");
    // Strip any leading/trailing whitespace
    privateKey = privateKey.trim();

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
    projectId,
  });
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const email = args.email ?? process.env.ADMIN_EMAIL;
  const uid = args.uid;

  if (!uid && !email) {
    console.error(
      [
        "[set-admin] Missing target user.",
        "Usage:",
        "  npm run set-admin -- --email admin@example.com",
        "  npm run set-admin -- --uid FIREBASE_UID",
        "The user must already exist in Firebase Authentication.",
        "You can also set ADMIN_EMAIL in .env.local.",
      ].join("\n"),
    );
    process.exit(1);
  }

  const app = init();
  const auth = getAuth(app);
  const db = getFirestore(app);

  const user = uid
    ? await auth.getUser(uid)
    : await auth.getUserByEmail(String(email));

  const existingClaims = user.customClaims ?? {};
  await auth.setCustomUserClaims(user.uid, {
    ...existingClaims,
    admin: true,
  });

  const now = Timestamp.now();
  const profileRef = db.collection("profiles").doc(user.uid);
  const profileSnap = await profileRef.get();

  await profileRef.set(
    {
      uid: user.uid,
      email: user.email ?? "",
      displayName: user.displayName ?? "",
      role: "admin",
      updatedAt: now,
      ...(profileSnap.exists ? {} : { createdAt: now }),
    },
    { merge: true },
  );

  console.log(
    [
      "[set-admin] Done.",
      `  UID: ${user.uid}`,
      `  Email: ${user.email ?? "(none)"}`,
      "  Custom claim: admin = true",
      "  Profile document: profiles/" + user.uid,
      "",
      "Important: the user must sign out and sign in again (or refresh their ID token)",
      "before the new custom claim is present in the token.",
    ].join("\n"),
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error("[set-admin] Failed:", message);

  if (message.includes("no user record")) {
    console.error(
      "\nCreate the user first in Firebase Console → Authentication → Users, then retry.",
    );
  }

  process.exit(1);
});
