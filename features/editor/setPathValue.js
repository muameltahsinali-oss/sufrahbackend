/**
 * Immutable deep set by dot path, e.g. "sections.0.props.title".
 * Numeric segments become array indices.
 */
export function setPathValue(obj, path, value) {
  const parts = String(path)
    .split(/\.|\[|\]/)
    .filter(Boolean);
  if (!parts.length) return obj;

  const root =
    typeof structuredClone === "function"
      ? structuredClone(obj)
      : JSON.parse(JSON.stringify(obj));

  let cur = root;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    const nextKey = parts[i + 1];
    const isNextIndex = /^\d+$/.test(nextKey);
    if (cur[key] == null || typeof cur[key] !== "object") {
      cur[key] = isNextIndex ? [] : {};
    }
    cur = cur[key];
  }
  const last = parts[parts.length - 1];
  const lastKey = /^\d+$/.test(last) ? Number(last) : last;
  cur[lastKey] = value;
  return root;
}
