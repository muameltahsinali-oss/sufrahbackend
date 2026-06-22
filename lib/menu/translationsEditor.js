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
export function compactTranslationsForApi(translations, fields = CONTENT_FIELDS) {
  const next = {};
  for (const [loc, bucket] of Object.entries(normalizeTranslations(translations))) {
    const cleaned = {};
    for (const field of fields) {
      const val = bucket?.[field];
      if (typeof val === "string" && val.trim()) cleaned[field] = val.trim();
    }
    if (Object.keys(cleaned).length) next[loc] = cleaned;
  }
  return Object.keys(next).length ? next : null;
}

/**
 * Merge AI translation output into existing translations without dropping primary locale.
 */
export function mergeIncomingTranslations(existing, incoming, primary, primaryFields = CONTENT_FIELDS) {
  const loc = normalizeAppLocale(primary);
  const primaryBucket = {};
  for (const field of primaryFields) {
    const fromExisting = normalizeTranslations(existing)[loc]?.[field];
    if (typeof fromExisting === "string" && fromExisting.trim()) {
      primaryBucket[field] = fromExisting.trim();
    }
  }
  const base = syncPrimaryIntoTranslations(normalizeTranslations(existing), primaryBucket, loc);
  const patch = normalizeTranslations(incoming);
  for (const [bucketLoc, bucket] of Object.entries(patch)) {
    if (!bucket || typeof bucket !== "object") continue;
    base[bucketLoc] = { ...(base[bucketLoc] || {}) };
    for (const field of primaryFields) {
      const val = bucket[field];
      if (typeof val === "string" && val.trim()) {
        base[bucketLoc][field] = val.trim().slice(0, field === "name" ? 255 : field === "description" ? 2000 : 4000);
      }
    }
  }
  return base;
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

/** @returns {Record<string, { name?: string }>} */
export function emptyNameTranslations() {
  return { ar: {}, en: {}, ku: {} };
}

/**
 * @param {unknown} raw
 */
export function normalizeNameTranslations(raw) {
  const base = emptyNameTranslations();
  if (!raw || typeof raw !== "object") return base;
  for (const loc of ["ar", "en", "ku"]) {
    const bucket = raw[loc];
    if (!bucket || typeof bucket !== "object") continue;
    const name = bucket.name;
    if (typeof name === "string" && name.trim()) base[loc] = { name: name.trim() };
  }
  return base;
}

export function readNameTranslation(translations, locale, fallback = "") {
  const loc = normalizeAppLocale(locale);
  const bucket = normalizeNameTranslations(translations)[loc] || {};
  return bucket.name ?? fallback ?? "";
}

export function patchNameTranslation(translations, locale, name) {
  const loc = normalizeAppLocale(locale);
  const next = normalizeNameTranslations(translations);
  next[loc] = { name: String(name ?? "").trim() };
  return next;
}

export function syncPrimaryNameIntoTranslations(translations, name, primaryLocale) {
  return patchNameTranslation(translations, primaryLocale, name);
}

/**
 * @param {object} entity
 * @param {string[]} enabledLocales
 * @param {string} primaryLocale
 * @param {string[]} fields
 */
export function translationCoverage(entity, enabledLocales, primaryLocale, fields = CONTENT_FIELDS) {
  const primary = normalizeAppLocale(primaryLocale);
  const tr = normalizeTranslations(entity?.translations ?? {});
  const missing = [];
  for (const loc of enabledLocales) {
    if (loc === primary) continue;
    const bucket = tr[loc] || {};
    const incomplete = fields.some((f) => !String(bucket[f] ?? "").trim());
    if (incomplete) missing.push(loc);
  }
  return { missing, complete: missing.length === 0 };
}

/**
 * @returns {'complete' | 'partial' | 'empty'}
 */
export function localeTranslationStatus(entity, locale, primaryLocale, fields = CONTENT_FIELDS) {
  const loc = normalizeAppLocale(locale);
  const primary = normalizeAppLocale(primaryLocale);
  if (loc === primary) return "complete";
  const bucket = normalizeTranslations(entity?.translations ?? {})[loc] || {};
  const filled = fields.filter((f) => String(bucket[f] ?? "").trim()).length;
  if (filled === 0) return "empty";
  if (filled < fields.length) return "partial";
  return "complete";
}

/**
 * @returns {'complete' | 'partial' | 'empty'}
 */
export function localeNameStatus(entity, locale, primaryLocale) {
  return localeTranslationStatus(entity, locale, primaryLocale, ["name"]);
}

export function entityNeedsTranslation(entity, enabledLocales, primaryLocale, fields = CONTENT_FIELDS) {
  const { missing } = translationCoverage(entity, enabledLocales, primaryLocale, fields);
  return missing.length > 0;
}

export { CONTENT_FIELDS };
