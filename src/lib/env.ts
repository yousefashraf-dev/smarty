/**
 * Environment access.
 *
 * Server secrets are read lazily (inside getters) so that importing this module
 * never breaks `next build` or the public site when Firebase/Cloudinary is not
 * configured yet. Public variables are referenced statically so Next.js can
 * inline them into the client bundle.
 */

function requiredServer(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(
      `[smarty] Missing required server environment variable: ${name}. ` +
        `Copy .env.example to .env.local and fill it in.`,
    );
  }
  return value;
}

export const serverEnv = {
  get firebaseProjectId(): string {
    return requiredServer("FIREBASE_PROJECT_ID");
  },
  get firebaseClientEmail(): string {
    return requiredServer("FIREBASE_CLIENT_EMAIL");
  },
  get firebasePrivateKey(): string {
    let key = requiredServer("FIREBASE_PRIVATE_KEY");
    // Remove any carriage returns
    key = key.replace(/\r/g, "");
    // Ensure \\n escapes are converted to actual newlines
    key = key.replace(/\\n/g, "\n");
    // Strip any leading/trailing whitespace
    key = key.trim();
    return key;
  },
  get firebaseStorageBucket(): string {
    return process.env.FIREBASE_STORAGE_BUCKET ?? "";
  },
  get cloudinaryCloudName(): string {
    return requiredServer("CLOUDINARY_CLOUD_NAME");
  },
  get cloudinaryApiKey(): string {
    return requiredServer("CLOUDINARY_API_KEY");
  },
  get cloudinaryApiSecret(): string {
    return requiredServer("CLOUDINARY_API_SECRET");
  },
  get upstashUrl(): string | null {
    return process.env.UPSTASH_REDIS_REST_URL ?? null;
  },
  get upstashToken(): string | null {
    return process.env.UPSTASH_REDIS_REST_TOKEN ?? null;
  },
  get adminBootstrapEmail(): string {
    return process.env.ADMIN_EMAIL ?? "admin@smarty.eg";
  },
  get dashboardPassword(): string {
    return requiredServer("DASHBOARD_PASSWORD");
  },
  get dashboardSessionSecret(): string {
    return requiredServer("DASHBOARD_SESSION_SECRET");
  },
  get dashboardSessionHours(): number {
    const raw = process.env.DASHBOARD_SESSION_HOURS;
    const hours = raw ? Number.parseInt(raw, 10) : Number.NaN;
    // Default to a short-lived session (24h) unless explicitly overridden.
    if (!Number.isFinite(hours) || hours <= 0) return 24;
    return Math.min(hours, 24 * 30);
  },
} as const;

export const clientEnv = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "201285857090",
  cloudinaryCloudName:
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ??
    process.env.CLOUDINARY_CLOUD_NAME ??
    "",
  useFirebaseEmulator:
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true",
  firebase: {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
    messagingSenderId:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
  },
} as const;

export const isFirebaseClientConfigured = Boolean(
  clientEnv.firebase.apiKey &&
    clientEnv.firebase.projectId &&
    clientEnv.firebase.appId,
);
