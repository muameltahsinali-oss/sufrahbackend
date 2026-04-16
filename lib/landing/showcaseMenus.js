/**
 * قوائم تظهر في الصفحة الرئيسية — أضف الـ slug كما في رابط المنيو العام:
 *   https://your-domain.com/{slug}
 * اترك slug فارغاً "" حتى يُخفى الرابط أو يظهر "قريباً".
 *
 * Shared menus showcased on the home page — set `slug` to the public menu path segment.
 */

/** @type {{ id: string; slug: string; label: { en: string; ar: string } }[]} */
export const SHOWCASE_MENUS = [
  { id: "1", slug: "", label: { en: "Partner venue", ar: "مكان شريك" } },
  { id: "2", slug: "", label: { en: "Coffee & bakery", ar: "قهوة ومخبز" } },
  { id: "3", slug: "", label: { en: "Evening dining", ar: "عشاء" } },
];
