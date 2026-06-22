import { normalizeAppLocale } from "../i18n/localeUtils.js";

const LOCALE_NAMES = {
  ar: "Arabic",
  en: "English",
  ku: "Central Kurdish (Sorani, Arabic script)",
};

/**
 * @param {{ sourceLocale: string, targetLocales: string[], entity: { name?: string, description?: string, contents?: string }, fields?: string[] }} input
 */
export function buildEntityTranslatePrompt({ sourceLocale, targetLocales, entity, fields }) {
  const source = normalizeAppLocale(sourceLocale);
  const targets = targetLocales.map(normalizeAppLocale).filter((l) => l !== source);
  const fieldList = Array.isArray(fields) && fields.length ? fields : ["name", "description", "contents"];
  const fieldShape = fieldList.map((f) => `"${f}": "..."`).join(", ");
  const entityPayload = {};
  for (const field of fieldList) {
    entityPayload[field] = String(entity?.[field] ?? "");
  }
  return [
    `Translate restaurant menu content from ${LOCALE_NAMES[source] || source} to: ${targets.map((l) => LOCALE_NAMES[l] || l).join(", ")}.`,
    `Only translate these fields: ${fieldList.join(", ")}.`,
    "Context: Iraqi restaurant menu. Keep dish names natural for local diners.",
    "For Kurdish use Sorani in Arabic script.",
    "Do not change numbers or prices.",
    "Return strict JSON only:",
    `{ "translations": { "${targets[0] || "en"}": { ${fieldShape} } } }`,
    "Include every target locale as a key under translations.",
    "Source content JSON:",
    JSON.stringify(entityPayload, null, 2),
  ].join("\n");
}

/**
 * @param {{ sourceLocale: string, targetLocales: string[], categories: object[], items: object[] }} input
 */
export function buildMenuTranslatePrompt({ sourceLocale, targetLocales, categories, items }) {
  const source = normalizeAppLocale(sourceLocale);
  const targets = targetLocales.map(normalizeAppLocale).filter((l) => l !== source);
  const payload = {
    categories: (categories ?? []).map((c) => ({ id: c.id, name: c.name })),
    items: (items ?? []).map((it) => ({
      id: it.id,
      name: it.name,
      description: it.description ?? "",
      contents: it.contents ?? "",
    })),
  };
  return [
    `Translate this restaurant menu catalog from ${LOCALE_NAMES[source] || source}.`,
    `Target locales: ${targets.join(", ")}. Kurdish = Sorani Arabic script.`,
    "Return strict JSON:",
    `{ "categories": [{ "id": 1, "translations": { "en": { "name": "..." } } }], "items": [{ "id": 1, "translations": { "en": { "name": "...", "description": "...", "contents": "..." } } }] }`,
    "Only include ids present in source. Preserve meaning; do not invent items.",
    JSON.stringify(payload, null, 2),
  ].join("\n");
}

export function parseTranslateJson(raw) {
  const text = String(raw ?? "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  const parsed = JSON.parse(text);
  return parsed && typeof parsed === "object" ? parsed : {};
}

/**
 * @param {{ sourceLocale: string, targetLocales: string[], name: string }} input
 */
export function buildCategoryTranslatePrompt({ sourceLocale, targetLocales, name }) {
  return buildEntityTranslatePrompt({
    sourceLocale,
    targetLocales,
    entity: { name: String(name ?? ""), description: "", contents: "" },
  });
}

/**
 * @param {{ sourceLocale: string, targetLocales: string[], option_groups: object[] }} input
 */
export function buildOptionGroupsTranslatePrompt({ sourceLocale, targetLocales, option_groups }) {
  const source = normalizeAppLocale(sourceLocale);
  const targets = targetLocales.map(normalizeAppLocale).filter((l) => l !== source);
  const payload = (option_groups ?? []).map((g, gi) => ({
    index: gi,
    name: g?.name ?? "",
    options: (g?.options ?? []).map((o, oi) => ({ index: oi, name: o?.name ?? "" })),
  }));
  return [
    `Translate option group and option names from ${LOCALE_NAMES[source] || source}.`,
    `Target locales: ${targets.join(", ")}. Kurdish = Sorani Arabic script.`,
    "Return strict JSON:",
    `{ "option_groups": [{ "index": 0, "translations": { "en": { "name": "..." } }, "options": [{ "index": 0, "translations": { "en": { "name": "..." } } }] }] }`,
    "Only translate names. Preserve structure and indices.",
    JSON.stringify(payload, null, 2),
  ].join("\n");
}
