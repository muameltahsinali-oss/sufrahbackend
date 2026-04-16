import { nanoid } from "nanoid";

export { ensureUniqueSectionIds } from "../../lib/sectionIds.js";

/**
 * Create a new section row for the editor (allows multiple banners / featured blocks).
 */
export function createSectionEntry(type) {
  const t = String(type || "").trim().toLowerCase();
  if (t === "banner") {
    return {
      id: `banner-${nanoid(10)}`,
      type: "banner",
      enabled: true,
      props: { title: "Special offer", subtitle: "", ctaLabel: "Order now", ctaHref: "#" },
    };
  }
  if (t === "featureditems") {
    return {
      id: `featured-${nanoid(10)}`,
      type: "featuredItems",
      enabled: true,
      props: { title: "Featured", itemIds: [], maxItems: 6 },
    };
  }
  return {
    id: `${t || "section"}-${nanoid(10)}`,
    type: t,
    enabled: true,
  };
}

export function sectionLabel(type) {
  const t = String(type || "").toLowerCase();
  if (t === "featureditems") return "Featured items";
  if (!t) return "Section";
  return t[0].toUpperCase() + t.slice(1);
}

/**
 * Whether the user may remove this section row (core single blocks stay required).
 */
export function canRemoveSection(sec, list) {
  if (!sec || !Array.isArray(list)) return false;
  const t = String(sec.type || "").toLowerCase();
  const count = list.filter((x) => String(x.type || "").toLowerCase() === t).length;
  if (t === "hero" || t === "categories" || t === "footer") return count > 1;
  return true;
}
