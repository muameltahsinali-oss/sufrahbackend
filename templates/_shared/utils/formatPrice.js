import { formatMenuCurrency } from "../../../lib/currencyFormat";

/**
 * Localized price formatter — unified Iraqi Dinar for published menus.
 */
export function formatPrice(value, _settings, locale = "en") {
  return formatMenuCurrency(value, "IQD", locale);
}
