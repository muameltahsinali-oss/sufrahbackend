import { nanoid } from "nanoid";
import { getSectionTypeEntry, SECTION_TYPE_CATALOG } from "./sectionCatalog";

export { ensureUniqueSectionIds } from "../../lib/sectionIds.js";

/** Stable id prefix for a given canonical type. */
function idPrefixFor(type) {
  const t = String(type || "").trim();
  if (!t) return "section";
  // 'featuredItems' -> 'featured', everything else stays as-is.
  return t === "featuredItems" ? "featured" : t.toLowerCase();
}

/**
 * Create a new section row from the catalog. Returned id is unique per call.
 * Preserves canonical casing of the type (e.g. 'featuredItems').
 * @param {string} type
 */
export function createSectionEntry(type) {
  const entry = getSectionTypeEntry(type);
  const canonical = entry ? entry.type : String(type || "").trim();
  const props = entry?.defaultProps
    ? JSON.parse(JSON.stringify(entry.defaultProps))
    : undefined;
  const id = `${idPrefixFor(canonical)}-${nanoid(10)}`;
  return props
    ? { id, type: canonical, enabled: true, props }
    : { id, type: canonical, enabled: true };
}

/**
 * Duplicate an existing section: identical props, fresh id, enabled=true.
 * Falls back to `createSectionEntry` if the source is invalid.
 */
export function duplicateSectionEntry(source) {
  if (!source || typeof source !== "object") return null;
  const canonical = String(source.type || "").trim();
  if (!canonical) return null;
  const id = `${idPrefixFor(canonical)}-${nanoid(10)}`;
  const props =
    source.props && typeof source.props === "object"
      ? JSON.parse(JSON.stringify(source.props))
      : undefined;
  const next = { id, type: canonical, enabled: true };
  if (props) next.props = props;
  if (typeof source.label === "string" && source.label.trim()) {
    next.label = source.label.trim();
  }
  return next;
}

/** Catalog-aware default label for a type (English fallback when i18n missing). */
export function sectionLabel(type) {
  const entry = getSectionTypeEntry(type);
  if (entry) {
    const last = entry.labelKey.split(".").pop() || entry.type;
    return last[0].toUpperCase() + last.slice(1);
  }
  const t = String(type || "").toLowerCase();
  if (t === "featureditems") return "Featured items";
  if (!t) return "Section";
  return t[0].toUpperCase() + t.slice(1);
}

/**
 * Whether the user may remove this section row.
 * Locked types (hero/categories/footer) require at least one instance to remain.
 */
export function canRemoveSection(sec, list) {
  if (!sec || !Array.isArray(list)) return false;
  const entry = getSectionTypeEntry(sec.type);
  if (!entry?.locked) return true;
  const count = list.filter(
    (x) => String(x?.type || "").toLowerCase() === entry.type.toLowerCase(),
  ).length;
  return count > 1;
}

/** All addable types in catalog order. */
export const SECTION_TYPES = SECTION_TYPE_CATALOG.map((e) => e.type);
