import { normalizeAppLocale } from "../i18n/localeUtils.js";

const CONTENT_FIELDS = ["name", "description", "contents"];

/**
 * @returns {Record<string, { name?: string, description?: string, contents?: string }>}
 */
export function emptyTranslations() {
  return { ar: {}, en: {}, ku: {} };
}

/**
 * @param {unknown} raw
 */
export function normalizeTranslations(raw) {
  const base = emptyTranslations();
  if (!raw || typeof raw !== "object") return base;
  for (const loc of ["ar", "en", "ku"]) {
    const bucket = raw[loc];
    if (!bucket || typeof bucket !== "object") continue;
    base[loc] = {};
    for (const field of CONTENT_FIELDS) {
      const val = bucket[field];
      if (typeof val === "string" && val.trim()) base[loc][field] = val.trim();
    }
  }
  return base;
}

/**
 * Apply primary-locale field values into translations map before save.
 * @param {ReturnType<typeof normalizeTranslations>} translations
 * @param {Record<string, string>} primaryFields
 * @param {string} primaryLocale
 */
export function syncPrimaryIntoTranslations(translations, primaryFields, primaryLocale) {
  const loc = normalizeAppLocale(primaryLocale);
  const next = normalizeTranslations(translations);
  next[loc] = { ...(next[loc] || {}) };
  for (const field of CONTENT_FIELDS) {
    const val = primaryFields[field];
    if (typeof val === "string") next[loc][field] = val.trim();
  }
  return next;
}

/**
 * Strip empty locale buckets for API payload.
 * @param {ReturnType<typeof normalizeTranslations>} translations
 */
export function compactTranslationsForApi(translations) {
  const next = {};
  for (const [loc, bucket] of Object.entries(normalizeTranslations(translations))) {
    const cleaned = {};
    for (const [field, val] of Object.entries(bucket || {})) {
      if (typeof val === "string" && val.trim()) cleaned[field] = val.trim();
    }
    if (Object.keys(cleaned).length) next[loc] = cleaned;
  }
  return Object.keys(next).length ? next : null;
}

/**
 * Read localized fields for editor tab display.
 */
export function readTranslationFields(translations, locale, fallback = {}) {
  const loc = normalizeAppLocale(locale);
  const bucket = normalizeTranslations(translations)[loc] || {};
  return {
    name: bucket.name ?? fallback.name ?? "",
    description: bucket.description ?? fallback.description ?? "",
    contents: bucket.contents ?? fallback.contents ?? "",
  };
}

/**
 * Patch one locale bucket in translations state.
 */
export function patchTranslationLocale(translations, locale, patch) {
  const loc = normalizeAppLocale(locale);
  const next = normalizeTranslations(translations);
  next[loc] = { ...(next[loc] || {}), ...patch };
  return next;
}

export { CONTENT_FIELDS };
