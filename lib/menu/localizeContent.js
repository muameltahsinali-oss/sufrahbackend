import { normalizeAppLocale } from "../i18n/localeUtils.js";
import { normalizeMenuLanguages } from "./languages.js";

/**
 * Resolve one localized field from entity translations + primary columns.
 * @param {Record<string, unknown> | null | undefined} entity
 * @param {string} field
 * @param {string} locale
 * @param {{ primary?: string, fallback?: string }} [opts]
 */
export function resolveLocalizedField(entity, field, locale, opts = {}) {
  if (!entity) return "";
  const loc = normalizeAppLocale(locale);
  const primary = normalizeAppLocale(opts.primary ?? "ar");

  const translations = entity.translations && typeof entity.translations === "object" ? entity.translations : null;
  if (translations) {
    const direct = translations[loc];
    if (direct && typeof direct === "object") {
      const val = direct[field];
      if (typeof val === "string" && val.trim()) return val.trim();
    }
    if (loc !== primary) {
      const primaryBucket = translations[primary];
      if (primaryBucket && typeof primaryBucket === "object") {
        const val = primaryBucket[field];
        if (typeof val === "string" && val.trim()) return val.trim();
      }
    }
  }

  const primaryVal = entity[field];
  if (typeof primaryVal === "string" && primaryVal.trim()) return primaryVal.trim();
  if (primaryVal != null && primaryVal !== "") return String(primaryVal).trim();
  return "";
}

function localizeOption(option, locale, languages) {
  if (!option || typeof option !== "object") return option;
  return {
    ...option,
    name: resolveLocalizedField(option, "name", locale, {
      primary: languages.primary,
      fallback: languages.default,
    }),
  };
}

function localizeOptionGroup(group, locale, languages) {
  if (!group || typeof group !== "object") return group;
  const options = Array.isArray(group.options) ? group.options.map((o) => localizeOption(o, locale, languages)) : [];
  return {
    ...group,
    name: resolveLocalizedField(group, "name", locale, {
      primary: languages.primary,
      fallback: languages.default,
    }),
    options,
  };
}

function localizeItem(item, locale, languages) {
  if (!item || typeof item !== "object") return item;
  const optionGroups = Array.isArray(item.option_groups)
    ? item.option_groups.map((g) => localizeOptionGroup(g, locale, languages))
    : Array.isArray(item.optionGroups)
      ? item.optionGroups.map((g) => localizeOptionGroup(g, locale, languages))
      : undefined;

  const next = {
    ...item,
    name: resolveLocalizedField(item, "name", locale, {
      primary: languages.primary,
      fallback: languages.default,
    }),
    description: resolveLocalizedField(item, "description", locale, {
      primary: languages.primary,
      fallback: languages.default,
    }),
    contents: resolveLocalizedField(item, "contents", locale, {
      primary: languages.primary,
      fallback: languages.default,
    }),
  };
  if (optionGroups) {
    next.option_groups = optionGroups;
    next.optionGroups = optionGroups;
  }
  return next;
}

function localizeCategory(category, locale, languages) {
  if (!category || typeof category !== "object") return category;
  const items = Array.isArray(category.items)
    ? category.items.map((item) => localizeItem(item, locale, languages))
    : [];
  return {
    ...category,
    name: resolveLocalizedField(category, "name", locale, {
      primary: languages.primary,
      fallback: languages.default,
    }),
    items,
  };
}

/**
 * Localize published menu payload for guest display.
 * @param {{ menu?: object, categories?: object[] }} payload
 * @param {string} locale
 */
export function localizeMenuPayload(payload, locale) {
  const menu = payload?.menu && typeof payload.menu === "object" ? payload.menu : null;
  const languages = normalizeMenuLanguages(menu?.settings?.languages);
  const loc = normalizeAppLocale(locale);

  const categories = (Array.isArray(payload?.categories) ? payload.categories : []).map((cat) =>
    localizeCategory(cat, loc, languages),
  );

  const localizedMenu = menu
    ? {
        ...menu,
        name: resolveLocalizedField(menu, "name", loc, {
          primary: languages.primary,
          fallback: languages.default,
        }),
      }
    : null;

  return {
    ...payload,
    menu: localizedMenu,
    categories,
  };
}

/**
 * Resolve a settings string that may be plain text or { ar, en, ku }.
 * @param {string | Record<string, string> | null | undefined} value
 * @param {string} locale
 */
export function resolveLocalizedSettingsText(value, locale) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const loc = normalizeAppLocale(locale);
    const chain = loc === "ku" ? ["ku", "ar", "en"] : loc === "ar" ? ["ar", "en", "ku"] : ["en", "ar", "ku"];
    for (const key of chain) {
      const v = value[key];
      if (typeof v === "string" && v.trim()) return v.trim();
    }
  }
  return "";
}
