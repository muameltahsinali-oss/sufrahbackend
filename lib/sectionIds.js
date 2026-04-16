import { nanoid } from "nanoid";

/**
 * Ensure every section row has a stable unique id (legacy data / missing ids).
 */
export function ensureUniqueSectionIds(sections) {
  if (!Array.isArray(sections)) return sections;
  const seen = new Set();
  return sections.map((sec) => {
    if (!sec || typeof sec !== "object") return sec;
    let id = String(sec.id || sec.type || "section").trim();
    if (!id) id = `section-${nanoid(8)}`;
    if (seen.has(id)) {
      id = `${String(sec.type || "section")}-${nanoid(10)}`;
    }
    seen.add(id);
    return { ...sec, id };
  });
}
