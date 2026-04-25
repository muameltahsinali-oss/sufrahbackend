/**
 * Marketing / selector metadata for Sufrah menu templates (ids match API & editor).
 * Preview images are high-quality Unsplash photos that evoke each style (not literal screenshots).
 */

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
 */

/** @type {MenuTemplateMeta[]} */
export const MENU_TEMPLATE_CATALOG = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Spacious typography and calm whitespace for effortless scanning.",
    tags: ["Clean", "Fast", "Light"],
    categories: ["all", "premium"],
    previewSrc:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80&auto=format&fit=crop",
    previewAlt: "Minimal plated dish on a bright surface",
  },
  {
    id: "modern",
    name: "Modern",
    description: "Card-based sections with bold hierarchy and gallery-ready imagery.",
    tags: ["Bold", "Photo-first", "Contemporary"],
    categories: ["all", "creative"],
    recommended: true,
    previewSrc:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80&auto=format&fit=crop",
    previewAlt: "Colorful modern food spread",
  },
  {
    id: "classic",
    name: "Classic",
    description: "Timeless restaurant rhythm—sections, dividers, and readable menus.",
    tags: ["Traditional", "Trusted", "Readable"],
    categories: ["all", "premium"],
    previewSrc:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80&auto=format&fit=crop",
    previewAlt: "Elegant dining table setting",
  },
  {
    id: "luxury",
    name: "Luxury",
    description: "Premium spacing, refined type, and a high-end editorial feel.",
    tags: ["Premium", "Fine dining", "Elegant"],
    categories: ["all", "premium"],
    previewSrc:
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80&auto=format&fit=crop",
    previewAlt: "Fine dining dish with dark mood lighting",
  },
  {
    id: "street-food",
    name: "Street Food",
    description: "High-contrast, energetic layout built for quick picks and upsells.",
    tags: ["Fast", "Bold", "Casual"],
    categories: ["all", "fast-food"],
    previewSrc:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80&auto=format&fit=crop",
    previewAlt: "Juicy burger close-up",
  },
  {
    id: "coffee",
    name: "Café",
    description: "Warm tones and cozy rhythm—perfect for drinks, pastries, and brunch.",
    tags: ["Cozy", "Warm", "Drinks"],
    categories: ["all", "cafe"],
    previewSrc:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80&auto=format&fit=crop",
    previewAlt: "Coffee cup and café atmosphere",
  },
  {
    id: "coffee-premium",
    name: "Coffee Premium",
    description: "Editorial coffee showcase with item-level customization and elevated details.",
    tags: ["Coffee", "Premium", "Interactive"],
    categories: ["all", "cafe", "premium"],
    previewSrc:
      "https://images.unsplash.com/photo-1498804103079-a6351b050096?w=800&q=80&auto=format&fit=crop",
    previewAlt: "Premium coffee cup close-up with dark tones",
  },
  {
    id: "space",
    name: "Futuristic",
    description: "Neon glass, depth, and motion-friendly blocks for standout brands.",
    tags: ["Futuristic", "Neon", "Creative"],
    categories: ["all", "creative"],
    previewSrc:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80&auto=format&fit=crop",
    previewAlt: "Abstract neon lights and dark background",
  },
];

/** @type {{ id: TemplateFilterTab; label: string }[]} */
export const TEMPLATE_FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "fast-food", label: "Fast Food" },
  { id: "cafe", label: "Café" },
  { id: "premium", label: "Premium" },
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
