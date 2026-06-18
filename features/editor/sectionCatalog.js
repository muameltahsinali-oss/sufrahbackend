/**
 * Section Type Catalog — single source of truth for section type metadata.
 *
 * Adding a new section type is a 2-step process:
 *  1. Append a row here (id, group, allowMultiple, labelKey).
 *  2. Add a renderer in templates/_shared/parts/renderUniversalSection.js
 *     (or a per-template handler if it needs custom styling).
 *
 * The editor (Sections panel + Add drawer) reads this list automatically.
 */

/** @typedef {'layout' | 'content' | 'media' | 'social' | 'spacing'} SectionGroup */

/** @typedef {Object} SectionTypeEntry
 * @property {string}        type           canonical type (lowercase, may be camelCase like 'featuredItems')
 * @property {SectionGroup}  group
 * @property {string}        icon           icon id, see features/editor/SectionIcons.jsx
 * @property {boolean}       allowMultiple  if false, only one instance is allowed
 * @property {boolean}       [locked]       if true, removing the last instance is blocked
 * @property {string}        labelKey       i18n key for short label
 * @property {string}        descKey        i18n key for one-line description
 * @property {Object}        [defaultProps] optional default props for new instances
 */

/** @type {SectionTypeEntry[]} */
export const SECTION_TYPE_CATALOG = [
  {
    type: "hero",
    group: "layout",
    icon: "hero",
    allowMultiple: false,
    locked: true,
    labelKey: "editor.sectionType.hero",
    descKey: "editor.sectionType.hero.desc",
  },
  {
    type: "categories",
    group: "layout",
    icon: "grid",
    allowMultiple: false,
    locked: true,
    labelKey: "editor.sectionType.categories",
    descKey: "editor.sectionType.categories.desc",
  },
  {
    type: "footer",
    group: "layout",
    icon: "footer",
    allowMultiple: false,
    locked: true,
    labelKey: "editor.sectionType.footer",
    descKey: "editor.sectionType.footer.desc",
  },
  {
    type: "banner",
    group: "content",
    icon: "megaphone",
    allowMultiple: true,
    labelKey: "editor.sectionType.banner",
    descKey: "editor.sectionType.banner.desc",
    defaultProps: {
      smartEnabled: true,
      newItemDays: 7,
      badge: "خصم {discount}%",
      title: "وفر على {itemName}!",
      subtitle: "",
      ctaLabel: "اطلب الآن",
      ctaHref: "#",
    },
  },
  {
    type: "featuredItems",
    group: "content",
    icon: "star",
    allowMultiple: true,
    labelKey: "editor.sectionType.featured",
    descKey: "editor.sectionType.featured.desc",
    defaultProps: {
      title: "Featured",
      itemIds: [],
      maxItems: 6,
    },
  },
  {
    type: "horizontalRail",
    group: "content",
    icon: "star",
    allowMultiple: true,
    labelKey: "editor.sectionType.horizontalRail",
    descKey: "editor.sectionType.horizontalRail.desc",
    defaultProps: {
      title: "Trending",
      itemIds: [],
      maxItems: 8,
    },
  },
  {
    type: "categoryNavigator",
    group: "layout",
    icon: "grid",
    allowMultiple: true,
    labelKey: "editor.sectionType.categoryNavigator",
    descKey: "editor.sectionType.categoryNavigator.desc",
    defaultProps: {
      mode: "tabs",
      showAll: true,
    },
  },
  {
    type: "gallery",
    group: "media",
    icon: "image",
    allowMultiple: true,
    labelKey: "editor.sectionType.gallery",
    descKey: "editor.sectionType.gallery.desc",
    defaultProps: {
      title: "",
      cols: 3,
      images: [],
    },
  },
  {
    type: "testimonials",
    group: "social",
    icon: "quote",
    allowMultiple: true,
    labelKey: "editor.sectionType.testimonials",
    descKey: "editor.sectionType.testimonials.desc",
    defaultProps: {
      title: "",
      items: [],
    },
  },
  {
    type: "spacer",
    group: "spacing",
    icon: "space",
    allowMultiple: true,
    labelKey: "editor.sectionType.spacer",
    descKey: "editor.sectionType.spacer.desc",
    defaultProps: {
      height: "md",
    },
  },
  {
    type: "bottomDock",
    group: "layout",
    icon: "footer",
    allowMultiple: true,
    labelKey: "editor.sectionType.bottomDock",
    descKey: "editor.sectionType.bottomDock.desc",
    defaultProps: {
      enabled: true,
      style: "floating",
      items: [
        { id: "home", label: "Home", target: "hero", enabled: true },
        { id: "popular", label: "Popular", target: "featureditems", enabled: true },
        { id: "menu", label: "Menu", target: "categories", enabled: true },
        { id: "more", label: "More", target: "footer", enabled: true },
      ],
    },
  },
];

/** Order of groups when shown in the Add drawer. */
export const SECTION_GROUP_ORDER = ["layout", "content", "media", "social", "spacing"];

/** i18n keys for the group headings. */
export const SECTION_GROUP_LABEL_KEYS = {
  layout: "editor.sections.group.layout",
  content: "editor.sections.group.content",
  media: "editor.sections.group.media",
  social: "editor.sections.group.social",
  spacing: "editor.sections.group.spacing",
};

/**
 * Find the catalog entry for a given section type (case-insensitive).
 * @param {string|null|undefined} type
 * @returns {SectionTypeEntry|null}
 */
export function getSectionTypeEntry(type) {
  const t = String(type || "").trim();
  if (!t) return null;
  const tl = t.toLowerCase();
  return (
    SECTION_TYPE_CATALOG.find((e) => e.type === t) ||
    SECTION_TYPE_CATALOG.find((e) => e.type.toLowerCase() === tl) ||
    null
  );
}

/**
 * Whether `type` is allowed to be added/duplicated given the current sections list.
 * Returns `{ ok, reason }`.
 * @param {string} type
 * @param {Array} list
 */
export function canAddSection(type, list) {
  const entry = getSectionTypeEntry(type);
  if (!entry) return { ok: false, reason: "unknown" };
  if (entry.allowMultiple) return { ok: true };
  const present = (list || []).some(
    (s) => String(s?.type || "").toLowerCase() === entry.type.toLowerCase(),
  );
  if (present) return { ok: false, reason: "alreadyAdded" };
  return { ok: true };
}
