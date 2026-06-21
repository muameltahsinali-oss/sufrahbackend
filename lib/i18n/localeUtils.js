/** @typedef {'ar' | 'en' | 'ku'} AppLocale */

export const APP_LOCALES = /** @type {const} */ (["ar", "en", "ku"]);

export const RTL_LOCALES = new Set(["ar", "ku"]);

/**
 * @param {string} locale
 * @returns {AppLocale}
 */
export function normalizeAppLocale(locale) {
  const s = String(locale ?? "").trim().toLowerCase();
  if (s === "ar" || s === "ku" || s === "en") return s;
  return "en";
}

/**
 * @param {string} locale
 */
export function isRtlLocale(locale) {
  return RTL_LOCALES.has(normalizeAppLocale(locale));
}

/**
 * Pick best available string from a dictionary row.
 * @param {Record<string, string> | undefined} row
 * @param {string} locale
 */
export function pickLocaleString(row, locale) {
  if (!row || typeof row !== "object") return "";
  const loc = normalizeAppLocale(locale);
  const chain =
    loc === "ku"
      ? [loc, "ar", "en"]
      : loc === "ar"
        ? [loc, "en", "ku"]
        : [loc, "ar", "ku"];
  for (const key of chain) {
    const val = row[key];
    if (typeof val === "string" && val.trim()) return val;
  }
  return "";
}
