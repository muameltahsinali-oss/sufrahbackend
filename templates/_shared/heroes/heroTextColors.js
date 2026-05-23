const HEX_COLOR = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

/** @typedef {{ title: string; subtitle: string; badge: string; location: string; cta: string; contact: string; rating: string }} HeroTextColors */

/** Defaults per published template (matches prior hero layouts). */
const PUBLISHED_DEFAULTS = /** @type {Record<string, HeroTextColors>} */ ({
  universal: {
    title: "#18181b",
    subtitle: "#52525b",
    badge: "#3f3f46",
    cta: "#ffffff",
    contact: "#3f3f46",
    rating: "#111827",
  },
  "pizza-italian": {
    title: "#450a0a",
    subtitle: "#7f1d1d",
    badge: "#b91c1c",
    cta: "#ffffff",
    contact: "#7f1d1d",
    rating: "#b91c1c",
  },
  "fast-food-modern": {
    title: "#18181b",
    subtitle: "#52525b",
    badge: "#be123c",
    cta: "#ffffff",
    contact: "#3f3f46",
    rating: "#be123c",
  },
  "clay-reveal": {
    title: "#18181b",
    subtitle: "#52525b",
    badge: "#6d28d9",
    cta: "#ffffff",
    contact: "#3f3f46",
    rating: "#6d28d9",
  },
  "dish-editorial": {
    title: "#fafafa",
    subtitle: "#e4e4e7",
    badge: "#e5e7eb",
    cta: "#ffffff",
    contact: "#f4f4f5",
    rating: "#e4e4e7",
  },
  bakery: {
    title: "#451a03",
    subtitle: "#78350f",
    badge: "#b45309",
    cta: "#ffffff",
    contact: "#78350f",
    rating: "#92400e",
  },
  "luxury-elite": {
    title: "#fffbeb",
    subtitle: "#fde68a",
    badge: "#fde68a",
    cta: "#18181b",
    contact: "#fef3c7",
    rating: "#fde68a",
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
  const tone = String(extras?.tone || "").toLowerCase();
  const dishBase =
    tone === "light"
      ? {
          title: "#18181b",
          subtitle: "#52525b",
          badge: "#3f3f46",
          cta: "#ffffff",
          contact: "#3f3f46",
          rating: "#3f3f46",
        }
      : PUBLISHED_DEFAULTS["dish-editorial"];
  const base = id === "dish-editorial" ? dishBase : PUBLISHED_DEFAULTS[id] || FALLBACK;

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
