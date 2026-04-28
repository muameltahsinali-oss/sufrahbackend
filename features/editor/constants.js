/**
 * Template editor — option lists. Templates and presets are derived from
 * the central registry so adding a new template is a single-file change.
 */

import { TEMPLATE_REGISTRY } from "../../templates/registry";

export const FONT_OPTIONS = [
  { id: "system", label: "System" },
  { id: "inter", label: "Inter-like" },
  { id: "serif", label: "Serif" },
  { id: "mono", label: "Mono" },
];

export const RADIUS_OPTIONS = [
  { id: "sm", label: "Small" },
  { id: "md", label: "Medium" },
  { id: "lg", label: "Large" },
  { id: "xl", label: "XL" },
  { id: "2xl", label: "2XL" },
];

export const SPACING_OPTIONS = [
  { id: "compact", label: "Compact" },
  { id: "normal", label: "Normal" },
  { id: "spacious", label: "Spacious" },
];

export const LAYOUT_OPTIONS = [
  { id: "grid", label: "Grid" },
  { id: "list", label: "List" },
];

export const SECTION_CATALOG = [
  { id: "hero", type: "hero", label: "Hero" },
  { id: "banner", type: "banner", label: "Banner" },
  { id: "featured", type: "featuredItems", label: "Featured items" },
  { id: "categories", type: "categories", label: "Categories" },
  { id: "footer", type: "footer", label: "Footer" },
];

/** Derived from TEMPLATE_REGISTRY — keeps editor in sync automatically. */
export const TEMPLATE_OPTIONS = TEMPLATE_REGISTRY.map((entry) => ({
  id: entry.id,
  label: entry.id,
  plan: entry.plan,
  nameKey: entry.meta?.nameKey,
}));

/**
 * Build a preset definition for a registry entry. Each preset reuses the
 * template's `defaultSettings` and the canonical section order.
 */
function buildPresetFor(entry) {
  return {
    id: entry.id,
    label: entry.id,
    apply: () => ({
      template: entry.id,
      settings: {
        ...entry.defaultSettings,
        showImages:
          typeof entry.defaultSettings?.showImages === "boolean"
            ? entry.defaultSettings.showImages
            : true,
      },
      sections: ["hero", "banner", "featuredItems", "categories", "footer"],
      banner: {
        title: "Special offer",
        subtitle: "Limited time only",
        ctaLabel: "Order now",
        ctaHref: "#",
      },
      featured: { title: "Featured", maxItems: 6, itemIds: [] },
    }),
  };
}

/** Derived from registry — one preset per template. */
export const PRESETS = TEMPLATE_REGISTRY.map((entry) => buildPresetFor(entry));
