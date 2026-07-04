/**
 * Marketing / selector metadata for Tawlah menu templates — derived directly
 * from the central registry (`templates/registry.js`).
 */

import { TEMPLATE_REGISTRY_META } from "../templates/registryMeta";

/** @typedef {'all' | 'fast-food' | 'cafe' | 'premium' | 'creative'} TemplateFilterTab */

/** @typedef {Object} MenuTemplateMeta
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {string[]} tags
 * @property {TemplateFilterTab[]} categories
 * @property {string} previewSrc
 * @property {string} [previewAlt]
 * @property {boolean} [recommended]
 * @property {string} [nameKey]
 * @property {string} [descKey]
 * @property {'starter'|'growth'} [plan]
 */

/** Resolve a base label from a key like "tmpl.catalog.<id>.name" → fallback id. */
function fallbackName(id) {
  return String(id || "")
    .split(/[-_]/)
    .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : ""))
    .join(" ");
}

/** @type {MenuTemplateMeta[]} */
export const MENU_TEMPLATE_CATALOG = TEMPLATE_REGISTRY_META
  .filter((entry) => !entry?.meta?.hidden)
  .map((entry) => ({
  id: entry.id,
  name: fallbackName(entry.id),
  description: entry.meta?.targeting || "",
  tags: Array.isArray(entry.meta?.tags) ? entry.meta.tags : [],
  categories: Array.isArray(entry.meta?.categories) ? entry.meta.categories : ["all"],
  previewSrc: String(entry.meta?.previewSrc || ""),
  previewAlt: entry.meta?.previewAlt,
  recommended: Boolean(entry.meta?.recommended),
  nameKey: entry.meta?.nameKey,
  descKey: entry.meta?.descKey,
  plan: entry.plan,
}));

/** @type {{ id: TemplateFilterTab; label: string }[]} */
export const TEMPLATE_FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "fast-food", label: "Fast Food" },
  { id: "cafe", label: "Café" },
  { id: "premium", label: "Signature" },
  { id: "creative", label: "Creative" },
];

/**
 * @param {TemplateFilterTab} tab
 * @returns {MenuTemplateMeta[]}
 */
export function filterTemplatesByTab(tab) {
  if (tab === "all") return MENU_TEMPLATE_CATALOG;
  return MENU_TEMPLATE_CATALOG.filter((t) => t.categories.includes(tab));
}
