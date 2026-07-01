/**
 * قوائم مختارة للصفحة الرئيسية — أضف slug كما في الرابط العام:
 *   https://your-domain.com/{slug}
 * اترك slug فارغاً ليتم تجاهل القائمة.
 *
 * Curated showcase menus — set `slug` to the public menu path segment.
 */

/** @typedef {{ id: string; slug: string; label: { en: string; ar: string }; logoUrl?: string | null }} ShowcaseMenuEntry */

/** @type {ShowcaseMenuEntry[]} */
export const SHOWCASE_MENUS = [
  {
    id: "redcrown",
    slug: "redcrown",
    label: { en: "Redcrown", ar: "ريدكراون" },
  },
  {
    id: "royal",
    slug: "royal",
    label: { en: "Royal", ar: "رويال" },
  },
  {
    id: "partner-3",
    slug: "",
    label: { en: "Partner venue", ar: "مكان شريك" },
  },
];
