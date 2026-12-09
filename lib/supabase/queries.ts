/**
 * Server-side Supabase query helpers — import only in server components / route handlers.
 * Wrapped with React cache() to deduplicate requests per render cycle.
 * Falls back gracefully to seeded catalog data if Supabase is paused or unreachable.
 */

import "server-only";
import { cache } from "react";
import { formatSupabaseError, supabaseAdmin } from "@/lib/supabase/server";
import type { Category, Product } from "@/types/database";

const FALLBACK_CREATED_AT = "2026-08-04T00:00:00.000Z";

const FALLBACK_CATEGORIES: Category[] = [
  {
    id: "a1b2c3d4-0001-4000-8000-000000000003",
    name: "Flanges",
    slug: "flanges",
    description: "Durable pipe flanges built to withstand extreme conditions",
    created_at: FALLBACK_CREATED_AT,
  },
  {
    id: "a1b2c3d4-0001-4000-8000-000000000001",
    name: "Gaskets",
    slug: "gaskets",
    description: "High-performance sealing gaskets for industrial applications",
    created_at: FALLBACK_CREATED_AT,
  },
  {
    id: "a1b2c3d4-0001-4000-8000-000000000004",
    name: "O-Rings",
    slug: "o-rings",
    description: "Premium O-rings in various materials and specifications",
    created_at: FALLBACK_CREATED_AT,
  },
  {
    id: "a1b2c3d4-0001-4000-8000-000000000002",
    name: "Seals",
    slug: "seals",
    description: "Precision-engineered seals for hydraulic and pneumatic systems",
    created_at: FALLBACK_CREATED_AT,
  },
];

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "b1b2c3d4-0001-4000-8000-000000000006",
    category_id: "a1b2c3d4-0001-4000-8000-000000000003",
    name: "Blind Flange",
    slug: "blind-flange",
    short_description:
      "Solid blind flange used to blank off piping, valves, and pressure vessels.",
    specs: {
      Material: "A105 / SS 304",
      "Pressure Class": "150# – 2500#",
      "Size Range": '1/2" – 48"',
      Facing: "Raised Face / Flat Face",
      Standard: "ASME B16.5 / B16.47",
    },
    images: ["/images/blind-flange.png"],
    is_active: true,
    created_at: FALLBACK_CREATED_AT,
  },
  {
    id: "b1b2c3d4-0001-4000-8000-000000000003",
    category_id: "a1b2c3d4-0001-4000-8000-000000000002",
    name: "Hydraulic Rod Seal",
    slug: "hydraulic-rod-seal",
    short_description:
      "Double-acting rod seal for heavy-duty hydraulic cylinders.",
    specs: {
      Material: "Polyurethane / NBR",
      "Pressure Rating": "Up to 400 bar",
      "Temperature Range": "-30°C to 110°C",
      "Shaft Diameter": "20 mm – 500 mm",
      Standard: "ISO 7425",
    },
    images: ["/images/hydraulic-rod-seal.png"],
    is_active: true,
    created_at: FALLBACK_CREATED_AT,
  },
  {
    id: "b1b2c3d4-0001-4000-8000-000000000004",
    category_id: "a1b2c3d4-0001-4000-8000-000000000002",
    name: "Mechanical Face Seal",
    slug: "mechanical-face-seal",
    short_description:
      "High-performance mechanical seal for rotating equipment and pumps.",
    specs: {
      Material: "Silicon Carbide / Carbon",
      "Pressure Rating": "Up to 25 bar",
      "Temperature Range": "-40°C to 260°C",
      "Shaft Size": "12 mm – 100 mm",
      Standard: "EN 12756",
    },
    images: ["/images/mechanical-face-seal.png"],
    is_active: true,
    created_at: FALLBACK_CREATED_AT,
  },
  {
    id: "b1b2c3d4-0001-4000-8000-000000000007",
    category_id: "a1b2c3d4-0001-4000-8000-000000000004",
    name: "Nitrile O-Ring",
    slug: "nitrile-o-ring",
    short_description:
      "General-purpose NBR O-ring with excellent oil and fuel resistance.",
    specs: {
      Material: "Nitrile (NBR) 70 Shore A",
      "Temperature Range": "-30°C to 120°C",
      "ID Range": "1 mm – 500 mm",
      "Cross Section": "1.5 mm – 10 mm",
      Standard: "AS 568 / ISO 3601",
    },
    images: ["/images/nitrile-o-ring.png"],
    is_active: true,
    created_at: FALLBACK_CREATED_AT,
  },
  {
    id: "b1b2c3d4-0001-4000-8000-000000000002",
    category_id: "a1b2c3d4-0001-4000-8000-000000000001",
    name: "Ring Joint Gasket",
    slug: "ring-joint-gasket",
    short_description:
      "Metallic ring joint gasket designed for high-pressure flanged connections.",
    specs: {
      Material: "SS 316 / Soft Iron",
      "Pressure Rating": "Up to 700 bar",
      "Temperature Range": "-29°C to 550°C",
      Types: "R, RX, BX",
      Standard: "ASME B16.20 / API 6A",
    },
    images: ["/images/ring-joint-gasket.png"],
    is_active: true,
    created_at: FALLBACK_CREATED_AT,
  },
  {
    id: "b1b2c3d4-0001-4000-8000-000000000001",
    category_id: "a1b2c3d4-0001-4000-8000-000000000001",
    name: "Spiral Wound Gasket",
    slug: "spiral-wound-gasket",
    short_description:
      "Metal-reinforced spiral wound gasket for high-pressure pipeline applications.",
    specs: {
      Material: "SS 304 / Graphite",
      "Pressure Rating": "Up to 250 bar",
      "Temperature Range": "-200°C to 550°C",
      Sizes: "DN 15 – DN 600",
      Standard: "ASME B16.20",
    },
    images: ["/images/spiral-wound-gasket.png"],
    is_active: true,
    created_at: FALLBACK_CREATED_AT,
  },
  {
    id: "b1b2c3d4-0001-4000-8000-000000000008",
    category_id: "a1b2c3d4-0001-4000-8000-000000000004",
    name: "Viton O-Ring",
    slug: "viton-o-ring",
    short_description:
      "High-temperature FKM O-ring for chemical and fuel system sealing.",
    specs: {
      Material: "Viton (FKM) 75 Shore A",
      "Temperature Range": "-20°C to 200°C",
      "ID Range": "2 mm – 400 mm",
      "Cross Section": "1.5 mm – 8 mm",
      Standard: "AS 568 / ISO 3601",
    },
    images: ["/images/viton-o-ring.png"],
    is_active: true,
    created_at: FALLBACK_CREATED_AT,
  },
  {
    id: "b1b2c3d4-0001-4000-8000-000000000005",
    category_id: "a1b2c3d4-0001-4000-8000-000000000003",
    name: "Weld Neck Flange",
    slug: "weld-neck-flange",
    short_description:
      "Forged weld neck flange for critical high-pressure piping systems.",
    specs: {
      Material: "A105 / SS 316L",
      "Pressure Class": "150# – 2500#",
      "Size Range": '1/2" – 24"',
      Facing: "Raised Face / RTJ",
      Standard: "ASME B16.5",
    },
    images: ["/images/weld-neck-flange.png"],
    is_active: true,
    created_at: FALLBACK_CREATED_AT,
  },
];

/**
 * Execute a Supabase query and fall back gracefully on connectivity/SSL/hibernation errors.
 * Uses console.warn (not console.error) so Next.js dev mode does not raise an error overlay.
 */
async function queryWithFallback<T>(
  action: string,
  run: () => PromiseLike<{
    data: unknown;
    error: { code?: string; message?: string } | null;
  }>,
  fallback: () => T,
  onNotFound?: () => T
): Promise<T> {
  try {
    const { data, error } = await run();
    if (error) {
      if (onNotFound && error.code === "PGRST116") {
        return onNotFound();
      }
      console.warn(
        `[Supabase] ${action}: ${formatSupabaseError(error)}. Using fallback catalog data.`
      );
      return fallback();
    }
    return (data as T) ?? fallback();
  } catch (err) {
    console.warn(
      `[Supabase] ${action}: ${formatSupabaseError(err)}. Using fallback catalog data.`
    );
    return fallback();
  }
}

/** Fetch all categories, ordered by name (cached per request). */
export const getCategories = cache(async (): Promise<Category[]> =>
  queryWithFallback(
    "Failed to fetch categories",
    () => supabaseAdmin.from("categories").select("*").order("name"),
    () => FALLBACK_CATEGORIES
  )
);

/** Fetch all active products (cached per request). */
export const getProducts = cache(async (): Promise<Product[]> =>
  queryWithFallback(
    "Failed to fetch products",
    () =>
      supabaseAdmin
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("name"),
    () => FALLBACK_PRODUCTS
  )
);

/** Fetch a single product by slug, or null if not found (cached per request). */
export const getProductBySlug = cache(
  async (slug: string): Promise<Product | null> =>
    queryWithFallback<Product | null>(
      `Failed to fetch product "${slug}"`,
      () =>
        supabaseAdmin
          .from("products")
          .select("*")
          .eq("slug", slug)
          .eq("is_active", true)
          .single(),
      () => FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? null,
      () => null
    )
);

/** Fetch all product slugs (cached per request). */
export const getAllProductSlugs = cache(async (): Promise<string[]> => {
  const rows = await queryWithFallback<{ slug: string }[]>(
    "Failed to fetch product slugs",
    () =>
      supabaseAdmin
        .from("products")
        .select("slug")
        .eq("is_active", true),
    () => FALLBACK_PRODUCTS.map((p) => ({ slug: p.slug }))
  );
  return rows.map((p) => p.slug);
});
