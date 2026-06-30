export function normalizePreferenceValue(value) {
  if (Array.isArray(value)) {
    return value
      .map((v) => String(v ?? "").trim())
      .filter(Boolean)
      .sort();
  }
  return String(value ?? "").trim();
}

export function normalizePreferencesMap(preferences) {
  if (!preferences || typeof preferences !== "object" || Array.isArray(preferences)) return {};
  const entries = Object.entries(preferences)
    .map(([key, value]) => [String(key), normalizePreferenceValue(value)])
    .filter(([key, value]) => {
      if (!key.trim()) return false;
      if (Array.isArray(value)) return value.length > 0;
      return String(value).length > 0;
    })
    .sort((a, b) => a[0].localeCompare(b[0]));
  return Object.fromEntries(entries);
}

function selectedKey(optionIds, preferences) {
  const optionsKey = [...new Set((optionIds ?? []).map((id) => Number(id)).filter((id) => id > 0))]
    .sort((a, b) => a - b)
    .join(",");
  const prefKey = JSON.stringify(normalizePreferencesMap(preferences));
  return `${optionsKey}::${prefKey}`;
}

export function buildLineKey(itemId, optionIds, preferences) {
  return `${String(itemId)}::${selectedKey(optionIds, preferences)}`;
}

export function clampCartQuantity(qty) {
  return Math.min(99, Math.max(1, Math.floor(Number(qty) || 1)));
}
