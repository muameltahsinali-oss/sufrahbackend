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
  { id: "none", label: "Sharp" },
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

export const LAYOUT_MODE_OPTIONS = [
  { id: "grid", label: "Grid Classic" },
  { id: "list", label: "List Classic" },
  { id: "cardscompact", label: "Cards Compact" },
  { id: "appfeed", label: "App Feed" },
  { id: "horizontalrails", label: "Horizontal Rails" },
];

export const CATEGORY_MODE_OPTIONS = [
  { id: "tabs", label: "Tabs" },
  { id: "tabswithall", label: "Tabs + All" },
  { id: "allonly", label: "All only" },
  { id: "nested", label: "Nested" },
];

export const BOTTOM_NAV_STYLE_OPTIONS = [
  { id: "floating", label: "Floating" },
  { id: "docked", label: "Docked" },
  { id: "minimal", label: "Minimal" },
  { id: "editorial", label: "Editorial" },
];

export const SECTION_CATALOG = [
  { id: "hero", type: "hero", label: "Hero" },
  { id: "banner", type: "banner", label: "Banner" },
  { id: "featured", type: "featuredItems", label: "Featured items" },
  { id: "categories", type: "categories", label: "Categories" },
  { id: "footer", type: "footer", label: "Footer" },
];

/** Derived from TEMPLATE_REGISTRY — keeps editor in sync automatically. */
export const TEMPLATE_OPTIONS = TEMPLATE_REGISTRY.filter((entry) => !entry?.meta?.hidden).map((entry) => ({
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
      sections: ["hero", "categories", "footer"],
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
export const PRESETS = TEMPLATE_REGISTRY.filter((entry) => !entry?.meta?.hidden).map((entry) => buildPresetFor(entry));
