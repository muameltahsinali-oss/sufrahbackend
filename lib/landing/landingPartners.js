/**
 * Partner / showcase menus for the landing page.
 *
 * Default: auto-fetched from GET /public/showcase/menus (top by menu_view visits).
 * Override: set NEXT_PUBLIC_LANDING_PARTNER_SLUGS=slug-a,slug-b to pin specific menus.
 */

/** @typedef {{ slug: string; name?: string; nameAr?: string; nameEn?: string; logoUrl?: string | null }} LandingPartnerSeed */

/** Optional static overrides when API metadata is missing. */
/** @type {LandingPartnerSeed[]} */
export const LANDING_PARTNER_SEEDS = [];

/**
 * @returns {string[]}
 */
export function getLandingPartnerSlugs() {
  const env = String(process.env.NEXT_PUBLIC_LANDING_PARTNER_SLUGS || "").trim();
  const fromEnv = env
    .split(/[,;\s]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (fromEnv.length) return [...new Set(fromEnv)];

  const fromSeeds = LANDING_PARTNER_SEEDS.map((s) => String(s.slug || "").trim()).filter(Boolean);
  return [...new Set(fromSeeds)];
}

/**
 * @param {string} slug
 * @returns {LandingPartnerSeed | undefined}
 */
export function getPartnerSeed(slug) {
  return LANDING_PARTNER_SEEDS.find((s) => s.slug === slug);
}
