import "server-only";

import { cache } from "react";
import type {
  Banner,
  Brand,
  Category,
  PartnerLogo,
  Product,
  Tag,
} from "@/types/models";
import { listBanners } from "@/lib/banners/store";
import { listProducts } from "@/lib/products/store";
import { getTaxonomy } from "@/lib/taxonomy/store";
import { buildDemoCatalog } from "./demo";

export interface CatalogData {
  configured: boolean;
  demo: boolean;
  products: Product[];
  categories: Category[];
  brands: Brand[];
  tags: Tag[];
  partners: PartnerLogo[];
  banners: Banner[];
}

const EMPTY_CATALOG: CatalogData = {
  configured: false,
  demo: false,
  products: [],
  categories: [],
  brands: [],
  tags: [],
  partners: [],
  banners: [],
};

function partnersFromBrands(brands: Brand[]): PartnerLogo[] {
  return brands.map((brand, index) => ({
    id: `partner-${brand.slug}`,
    name: brand.name,
    logoUrl: brand.logo?.url ?? "",
    publicId: brand.logo?.publicId ?? null,
    link: brand.website,
    order: brand.order ?? index,
    active: brand.active,
    createdAt: brand.createdAt,
    updatedAt: brand.updatedAt,
  }));
}

/**
 * Reads the public catalogue from the writable stores (Firestore when
 * available, local `.data/*.json` otherwise). The dashboard and the storefront
 * therefore always agree on the same products and taxonomy.
 */
export const getCatalog = cache(async (): Promise<CatalogData> => {
  try {
    const [products, taxonomy, banners] = await Promise.all([
      listProducts(),
      getTaxonomy(),
      listBanners(),
    ]);

    return {
      configured: true,
      demo: false,
      products: products
        .filter((product) => product.active && !product.archived)
        .sort((a, b) => b.createdAt.seconds - a.createdAt.seconds),
      categories: taxonomy.categories
        .filter((category) => category.active)
        .sort((a, b) => a.order - b.order),
      brands: taxonomy.brands
        .filter((brand) => brand.active)
        .sort((a, b) => a.order - b.order),
      tags: taxonomy.tags
        .filter((tag) => tag.active)
        .sort((a, b) => a.order - b.order),
      partners: partnersFromBrands(
        taxonomy.brands
          .filter((brand) => brand.active)
          .sort((a, b) => a.order - b.order),
      ),
      banners: banners
        .filter((banner) => banner.active)
        .sort((a, b) => a.order - b.order),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const demoEnabled =
      process.env.NODE_ENV !== "production" ||
      process.env.SMARTY_DEMO_CATALOG === "true";

    if (demoEnabled) {
      console.info(
        "[smarty] catalogue stores unavailable — serving the local demo catalogue.",
      );
      try {
        const demo = buildDemoCatalog();
        const stored = await listBanners();
        return {
          ...demo,
          demo: true,
          banners: stored
            .filter((banner) => banner.active)
            .sort((a, b) => a.order - b.order),
        };
      } catch {
        return { ...buildDemoCatalog(), demo: true };
      }
    }

    console.warn(`[smarty] catalogue unavailable: ${message}`);
    return EMPTY_CATALOG;
  }
});

export async function getProductBySlug(
  slug: string,
): Promise<Product | undefined> {
  const catalog = await getCatalog();
  return catalog.products.find((product) => product.slug === slug);
}
