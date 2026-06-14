/**
 * Partner / showcase menu slugs for the landing page.
 * Set NEXT_PUBLIC_LANDING_PARTNER_SLUGS=slug-a,slug-b (public menu path segments).
 * Menu names and logos are fetched live from GET /menu/{slug}.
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
