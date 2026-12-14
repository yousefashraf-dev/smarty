import { config } from "dotenv";
import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp, type Firestore } from "firebase-admin/firestore";

import { buildSearchKeywords, normalizeArabic } from "../src/lib/arabic";
import { computePrice, computeTotalStock } from "../src/lib/pricing";
import type { Product, ProductImage } from "../src/types/models";
import {
  banners,
  brands,
  categories,
  partnerLogos,
  products,
  seedSiteSettings,
  tags,
  type BrandSeed,
  type CategorySeed,
  type PartnerSeed,
  type ProductSeed,
  type TagSeed,
} from "../src/data/seed-data";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const DRY_RUN = process.argv.includes("--dry-run");

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    console.error(
      `\n[seed] Missing environment variable: ${name}\n` +
        "Copy .env.example to .env.local, fill in the Firebase service-account values, then retry.\n",
    );
    process.exit(1);
  }
  return value;
}

function initDb(): Firestore {
  const emulator = Boolean(
    process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST,
  );
  const emulatorProject =
    process.env.FIREBASE_PROJECT_ID ??
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ??
    "demo-smarty";

  const app = getApps().length
    ? getApp()
    : emulator
      ? initializeApp({ projectId: emulatorProject })
      : (() => {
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
        })();

  return getFirestore(app);
}

function buildSeo(titleAr: string, titleEn: string, descriptionAr: string, descriptionEn: string) {
  return {
    title: { ar: titleAr, en: titleEn },
    description: { ar: descriptionAr, en: descriptionEn },
    ogImage: null,
  };
}

function categoryDoc(seed: CategorySeed, now: Timestamp) {
  return {
    slug: seed.slug,
    name: seed.name,
    description: seed.description,
    image: {
      url: seed.imageUrl,
      publicId: null,
      alt: seed.name,
      width: null,
      height: null,
    },
    icon: seed.icon,
    parentId: seed.parentId,
    order: seed.order,
    active: seed.active,
    seo: buildSeo(
      seed.name.ar,
      seed.name.en,
      seed.description.ar,
      seed.description.en,
    ),
    createdAt: now,
    updatedAt: now,
  };
}

function brandDoc(seed: BrandSeed, now: Timestamp) {
  return {
    slug: seed.slug,
    name: seed.name,
    description: seed.description,
    logo: {
      url: seed.logoUrl,
      publicId: null,
      alt: seed.name,
      width: null,
      height: null,
    },
    website: seed.website,
    order: seed.order,
    active: seed.active,
    seo: buildSeo(
      seed.name.ar,
      seed.name.en,
      seed.description.ar,
      seed.description.en,
    ),
    createdAt: now,
    updatedAt: now,
  };
}

function tagDoc(seed: TagSeed, now: Timestamp) {
  return {
    slug: seed.slug,
    name: seed.name,
    type: seed.type,
    order: seed.order,
    active: seed.active,
    createdAt: now,
    updatedAt: now,
  };
}

function partnerDoc(seed: PartnerSeed, now: Timestamp) {
  return {
    name: seed.name,
    logoUrl: seed.logoUrl,
    publicId: null,
    link: seed.link,
    order: seed.order,
    active: seed.active,
    createdAt: now,
    updatedAt: now,
  };
}

function bannerDoc(
  seed: (typeof banners)[number],
  now: Timestamp,
) {
  return {
    type: seed.type,
    eyebrow: seed.eyebrow,
    title: seed.title,
    subtitle: seed.subtitle,
    image: {
      url: seed.imageUrl,
      publicId: null,
      alt: seed.title,
      width: 1600,
      height: 900,
    },
    ctaLabel: seed.ctaLabel,
    ctaHref: seed.ctaHref,
    order: seed.order,
    active: seed.active,
    startsAt: null,
    endsAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

function syncVariantImageIds(images: ProductImage[]): ProductImage[] {
  return images.map((image) => ({ ...image }));
}

function productDoc(
  seed: ProductSeed,
  keywords: string[],
  now: Timestamp,
): Omit<Product, "id"> {
  const variants = seed.variants.map((variant) => ({
    ...variant,
    images: syncVariantImageIds(variant.images),
  }));

  const price = computePrice(seed.price, seed.discount);
  const totalStock = computeTotalStock(seed.stock, variants);
  const inStock = seed.trackInventory ? totalStock > 0 : true;
  const nameNormalized = normalizeArabic(`${seed.name.ar} ${seed.name.en}`);
  const searchKeywords = buildSearchKeywords([
    seed.name.ar,
    seed.name.en,
    seed.slug,
    seed.baseSku,
    ...seed.variants.flatMap((variant) => [
      variant.name.ar,
      variant.name.en,
      variant.sku,
    ]),
    ...keywords,
  ]);

  return {
    slug: seed.slug,
    name: seed.name,
    shortDescription: seed.shortDescription,
    description: seed.description,
    categoryId: seed.categoryId,
    brandId: seed.brandId,
    tagIds: seed.tagIds,
    images: syncVariantImageIds(seed.images),
    hasVariants: seed.hasVariants,
    variants,
    specs: seed.specs,
    whatsInBox: seed.whatsInBox,
    warranty: seed.warranty,
    baseSku: seed.baseSku,
    price: seed.price,
    discount: seed.discount,
    currency: seed.currency,
    stock: seed.stock,
    lowStockThreshold: seed.lowStockThreshold,
    trackInventory: seed.trackInventory,
    active: seed.active,
    featured: seed.featured,
    newArrival: seed.newArrival,
    archived: false,
    seo: buildSeo(
      seed.name.ar,
      seed.name.en,
      seed.shortDescription.ar,
      seed.shortDescription.en,
    ),
    finalPrice: price.finalPrice,
    totalStock,
    inStock,
    onSale: price.onSale,
    nameNormalized,
    searchKeywords,
    createdAt: now,
    updatedAt: now,
  };
}

async function main(): Promise<void> {
  const now = Timestamp.now();

  const categoryById = new Map(categories.map((item) => [item.id, item]));
  const brandById = new Map(brands.map((item) => [item.id, item]));
  const tagById = new Map(tags.map((item) => [item.id, item]));

  const keywordsFor = (seed: ProductSeed): string[] => {
    const category = categoryById.get(seed.categoryId);
    const brand = brandById.get(seed.brandId);
    const tagNames = seed.tagIds.flatMap((id) => {
      const tag = tagById.get(id);
      return tag ? [tag.name.ar, tag.name.en] : [];
    });

    return [
      category?.name.ar,
      category?.name.en,
      brand?.name.ar,
      brand?.name.en,
      ...tagNames,
    ].filter((value): value is string => Boolean(value));
  };

  if (DRY_RUN) {
    categories.forEach((category) => categoryDoc(category, now));
    brands.forEach((brand) => brandDoc(brand, now));
    tags.forEach((tag) => tagDoc(tag, now));
    partnerLogos.forEach((partner) => partnerDoc(partner, now));
    banners.forEach((banner) => bannerDoc(banner, now));
    products.forEach((seed) => productDoc(seed, keywordsFor(seed), now));

    console.log(
      `[seed] Dry run OK: ${categories.length} categories, ${brands.length} brands, ` +
        `${tags.length} tags, ${partnerLogos.length} partners, ${banners.length} banners, ` +
        `${products.length} products. Nothing was written.`,
    );
    return;
  }

  const db = initDb();

  const counterRef = db.collection("counters").doc("orders");
  const counterSnap = await counterRef.get();

  const batch = db.batch();
  const operations: Array<() => void> = [];

  for (const category of categories) {
    operations.push(() =>
      batch.set(db.collection("categories").doc(category.id), categoryDoc(category, now)),
    );
  }

  for (const brand of brands) {
    operations.push(() =>
      batch.set(db.collection("brands").doc(brand.id), brandDoc(brand, now)),
    );
  }

  for (const tag of tags) {
    operations.push(() =>
      batch.set(db.collection("tags").doc(tag.id), tagDoc(tag, now)),
    );
  }

  for (const partner of partnerLogos) {
    operations.push(() =>
      batch.set(db.collection("partnerLogos").doc(partner.id), partnerDoc(partner, now)),
    );
  }

  for (const banner of banners) {
    operations.push(() =>
      batch.set(db.collection("banners").doc(banner.id), bannerDoc(banner, now)),
    );
  }

  for (const seed of products) {
    operations.push(() =>
      batch.set(
        db.collection("products").doc(seed.id),
        productDoc(seed, keywordsFor(seed), now),
      ),
    );
  }

  operations.push(() =>
    batch.set(
      db.collection("siteSettings").doc("main"),
      { ...seedSiteSettings, updatedAt: now },
    ),
  );

  if (!counterSnap.exists) {
    operations.push(() =>
      batch.set(counterRef, { value: 0, updatedAt: now }),
    );
  }

  if (operations.length > 450) {
    throw new Error(`Seed batch too large (${operations.length} writes, limit 450).`);
  }

  operations.forEach((operation) => operation());
  await batch.commit();

  console.log(
    [
      "[seed] Done.",
      `  Categories: ${categories.length}`,
      `  Brands: ${brands.length}`,
      `  Tags: ${tags.length}`,
      `  Partner logos: ${partnerLogos.length}`,
      `  Banners: ${banners.length}`,
      `  Products: ${products.length} (with variants: ${products.filter((p) => p.hasVariants).length})`,
      `  Site settings: siteSettings/main`,
      `  Orders counter: ${counterSnap.exists ? "kept existing value" : "initialised to 0"}`,
    ].join("\n"),
  );
}

main().catch((error: unknown) => {
  console.error("[seed] Failed:", error);
  process.exit(1);
});
