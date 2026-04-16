/**
 * Format prices for a menu's configured currency (IQD or USD).
 * @param {number|string} value
 * @param {'IQD'|'USD'} currency
 * @param {string} [locale]
 */
export function formatMenuCurrency(value, currency, locale = "en") {
  const c = currency === "USD" ? "USD" : "IQD";
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "—";
  if (c === "IQD") {
    const rounded = Math.round(num);
    return `${new Intl.NumberFormat(locale === "ar" ? "ar-IQ" : "en-US").format(rounded)} IQD`;
  }
  return new Intl.NumberFormat(locale === "ar" ? "ar-IQ" : "en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
}
