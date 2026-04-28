import { formatMenuCurrency } from "../../../lib/currencyFormat";

/**
 * Localized price formatter that respects menu currency setting.
 * Falls back to USD when currency missing.
 */
export function formatPrice(value, settings, locale = "en") {
  const currency = String(settings?.currency || "USD").toUpperCase();
  if (currency === "IQD" || currency === "USD") {
    return formatMenuCurrency(value, currency, locale);
  }
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "—";
  return new Intl.NumberFormat(locale === "ar" ? "ar-IQ" : "en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
}
