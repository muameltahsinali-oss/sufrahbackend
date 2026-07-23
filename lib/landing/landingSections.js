/**
 * Landing page section keys — must match backend LandingSectionsService::keys().
 */

export const LANDING_SECTION_KEYS = [
  "hero",
  "problem",
  "before_after",
  "showcase",
  "restaurants",
  "how_it_works",
  "features",
  "smart_import",
  "pricing",
  "final_cta",
  "whatsapp",
];

/** Sections hidden by default for a leaner landing; toggleable from admin. */
const DEFAULT_HIDDEN_LANDING_SECTIONS = new Set([
  "problem",
  "before_after",
  "showcase",
  "restaurants",
  "smart_import",
]);

/** @type {Record<string, boolean>} */
export const DEFAULT_LANDING_SECTION_VISIBILITY = Object.fromEntries(
  LANDING_SECTION_KEYS.map((key) => [key, !DEFAULT_HIDDEN_LANDING_SECTIONS.has(key)]),
);

/**
 * @typedef {{ key: string, labelKey: string, anchor?: string | null, navKey?: string | null }} LandingSectionMeta
 */

/** @type {LandingSectionMeta[]} */
export const LANDING_SECTIONS_META = [
  { key: "hero", labelKey: "admin.landing.sections.hero" },
  { key: "problem", labelKey: "admin.landing.sections.problem" },
  { key: "before_after", labelKey: "admin.landing.sections.beforeAfter" },
  { key: "showcase", labelKey: "admin.landing.sections.showcase", anchor: "#showcase", navKey: "showcase" },
  { key: "restaurants", labelKey: "admin.landing.sections.restaurants", anchor: "#restaurants", navKey: "restaurants" },
  { key: "how_it_works", labelKey: "admin.landing.sections.howItWorks", anchor: "#how-it-works", navKey: "how" },
  { key: "features", labelKey: "admin.landing.sections.features", anchor: "#features", navKey: "features" },
  { key: "smart_import", labelKey: "admin.landing.sections.smartImport", anchor: "#smart-import" },
  { key: "pricing", labelKey: "admin.landing.sections.pricing", anchor: "#pricing", navKey: "pricing" },
  { key: "final_cta", labelKey: "admin.landing.sections.finalCta" },
  { key: "whatsapp", labelKey: "admin.landing.sections.whatsapp" },
];

/**
 * @param {Record<string, boolean> | null | undefined} visibility
 * @param {string} key
 */
export function isLandingSectionVisible(visibility, key) {
  if (!visibility || typeof visibility !== "object") return true;
  if (visibility[key] === false) return false;
  return true;
}

/**
 * Coerce API/cache values to boolean visibility.
 * @param {unknown} value
 */
function toSectionBool(value) {
  if (value === false || value === 0 || value === "false" || value === "0") return false;
  if (value === true || value === 1 || value === "true" || value === "1") return true;
  return Boolean(value);
}

/**
 * @param {unknown} raw
 * @returns {Record<string, boolean>}
 */
export function normalizeLandingSectionVisibility(raw) {
  const base = { ...DEFAULT_LANDING_SECTION_VISIBILITY };
  if (!raw || typeof raw !== "object") return base;

  for (const key of LANDING_SECTION_KEYS) {
    if (Object.prototype.hasOwnProperty.call(raw, key)) {
      base[key] = toSectionBool(/** @type {Record<string, unknown>} */ (raw)[key]);
    }
  }

  return base;
}
