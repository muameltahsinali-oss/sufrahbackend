/**
 * Unified display currency for Safrah (Iraqi Dinar).
 * Menu/catalog prices use major units (same numeric scale stored on items).
 * Admin billing amounts use minor units (divide by 100 → dinars).
 */

export const APP_DISPLAY_CURRENCY = "IQD";

/**
 * Format catalog/menu prices (major units: dinars).
 * Second argument kept for API compatibility; ignored — always IQD.
 * @param {number|string} value
 * @param {string} [_currencyIgnored]
 * @param {string} [locale]
 */
export function formatMenuCurrency(value, _currencyIgnored = APP_DISPLAY_CURRENCY, locale = "en") {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "—";
  const rounded = Math.round(num);
  return `${new Intl.NumberFormat(locale === "ar" ? "ar-IQ" : "en-US").format(rounded)} IQD`;
}

/**
 * Format amounts stored as minor units (e.g. API `*_cents`).
 * Uses `currencyCode` when it is a 3-letter ISO code; otherwise falls back to IQD.
 * @param {number|string} amountMinor
 * @param {string} [currencyCode]
 * @param {string} [locale]
 */
export function formatAdminMinorUnits(amountMinor, currencyCode = APP_DISPLAY_CURRENCY, locale = "en") {
  const num = typeof amountMinor === "number" ? amountMinor : Number(amountMinor);
  if (!Number.isFinite(num)) return "—";
  const major = num / 100;
  const cur =
    typeof currencyCode === "string" && /^[A-Z]{3}$/i.test(currencyCode.trim())
      ? currencyCode.trim().toUpperCase()
      : APP_DISPLAY_CURRENCY;
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar-IQ" : "en-US", {
      style: "currency",
      currency: cur,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    return `${major.toFixed(2)} ${cur}`;
  }
}
