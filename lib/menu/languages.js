import { APP_LOCALES, normalizeAppLocale } from "../i18n/localeUtils.js";

export const MENU_LANGUAGE_DEFAULTS = {
  enabled: ["ar", "en", "ku"],
  default: "ar",
  primary: "ar",
  showSwitcher: true,
};

/**
 * @param {unknown} raw
 */
export function normalizeMenuLanguages(raw) {
  const input = raw && typeof raw === "object" ? raw : {};
  let enabled = Array.isArray(input.enabled)
    ? input.enabled.map((l) => normalizeAppLocale(l)).filter((l) => APP_LOCALES.includes(l))
    : [...MENU_LANGUAGE_DEFAULTS.enabled];
  enabled = [...new Set(enabled)];
  if (!enabled.length) enabled = ["ar"];

  let primary = normalizeAppLocale(input.primary ?? MENU_LANGUAGE_DEFAULTS.primary);
  if (!enabled.includes(primary)) primary = enabled[0];

  let defaultLocale = normalizeAppLocale(input.default ?? input.defaultLocale ?? MENU_LANGUAGE_DEFAULTS.default);
  if (!enabled.includes(defaultLocale)) defaultLocale = enabled[0];

  const showSwitcher =
    typeof input.showSwitcher === "boolean" ? input.showSwitcher : MENU_LANGUAGE_DEFAULTS.showSwitcher;

  return {
    enabled,
    default: defaultLocale,
    primary,
    showSwitcher,
  };
}

/**
 * @param {ReturnType<typeof normalizeMenuLanguages>} languages
 * @param {string} locale
 */
export function isLocaleEnabled(languages, locale) {
  const loc = normalizeAppLocale(locale);
  return (languages?.enabled ?? []).includes(loc);
}
