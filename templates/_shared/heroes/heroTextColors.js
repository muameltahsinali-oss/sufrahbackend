const HEX_COLOR = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

/** @typedef {{ title: string; subtitle: string; badge: string; location: string; cta: string; contact: string; rating: string }} HeroTextColors */

/** Defaults per published template (matches prior hero layouts). */
const PUBLISHED_DEFAULTS = /** @type {Record<string, HeroTextColors>} */ ({
  "marketplace-modern": {
    title: "#18181b",
    subtitle: "#52525b",
    badge: "#3f3f46",
    cta: "#ffffff",
    contact: "#3f3f46",
    rating: "#111827",
  },
  "fast-food-modern": {
    title: "#18181b",
    subtitle: "#52525b",
    badge: "#be123c",
    cta: "#ffffff",
    contact: "#3f3f46",
    rating: "#be123c",
  },
});

const FALLBACK = PUBLISHED_DEFAULTS["fast-food-modern"];

function normalizeHex(value, fallback) {
  const raw = String(value ?? "").trim();
  if (HEX_COLOR.test(raw)) return raw.length === 4 ? raw : raw;
  return fallback;
}

/**
 * @param {string} templateId
 * @param {Record<string, unknown>} [extras]
 * @returns {HeroTextColors}
 */
export function resolveHeroTextColors(templateId, extras = {}) {
  const id = String(templateId || "").toLowerCase();
  const base = PUBLISHED_DEFAULTS[id] || FALLBACK;

  return {
    title: normalizeHex(extras.heroTitleColor, base.title),
    subtitle: normalizeHex(extras.heroSubtitleColor, base.subtitle),
    badge: normalizeHex(extras.heroBadgeColor, base.badge),
    location: normalizeHex(extras.heroLocationColor, base.subtitle),
    cta: normalizeHex(extras.heroCtaTextColor, base.cta),
    contact: normalizeHex(extras.heroContactTextColor, base.contact),
    rating: normalizeHex(extras.heroRatingTextColor, base.rating),
  };
}
