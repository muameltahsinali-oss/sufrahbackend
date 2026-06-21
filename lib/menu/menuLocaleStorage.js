import { normalizeAppLocale } from "../i18n/localeUtils.js";

function storageKey(menuId) {
  return `safrah_menu_locale:${String(menuId ?? "unknown")}`;
}

/**
 * @param {string | number} menuId
 * @returns {string | null}
 */
export function readMenuLocale(menuId) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey(menuId));
    if (!raw) return null;
    return normalizeAppLocale(raw);
  } catch {
    return null;
  }
}

/**
 * @param {string | number} menuId
 * @param {string} locale
 */
export function writeMenuLocale(menuId, locale) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(menuId), normalizeAppLocale(locale));
  } catch {
    /* ignore */
  }
}
