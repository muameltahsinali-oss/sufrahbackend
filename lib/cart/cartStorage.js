export function cartStorageKey(menuId) {
  return `safrah:cart:${String(menuId ?? "unknown")}`;
}

export function checkoutStorageKey(menuId) {
  return `safrah:checkout:${String(menuId ?? "unknown")}`;
}

export function readPersistedCart(menuId) {
  if (typeof window === "undefined" || !menuId) return [];
  try {
    const raw = window.localStorage.getItem(cartStorageKey(menuId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writePersistedCart(menuId, lines) {
  if (typeof window === "undefined" || !menuId) return;
  try {
    if (!Array.isArray(lines) || lines.length === 0) {
      window.localStorage.removeItem(cartStorageKey(menuId));
      return;
    }
    window.localStorage.setItem(cartStorageKey(menuId), JSON.stringify(lines));
  } catch {
    /* localStorage may be disabled */
  }
}

export function normalizePersistedCartLine(line) {
  if (!line || typeof line !== "object") return null;
  const itemId = String(line.itemId ?? "").trim();
  const quantity = Number(line.quantity ?? 0);
  if (!itemId || quantity <= 0) return null;
  return {
    id: String(line.id || `${itemId}-${Date.now()}`),
    key: String(line.key || itemId),
    itemId,
    optionIds: Array.isArray(line.optionIds)
      ? [...new Set(line.optionIds.map((id) => Number(id)).filter(Number.isFinite))]
      : [],
    preferences:
      line.preferences && typeof line.preferences === "object" && !Array.isArray(line.preferences)
        ? line.preferences
        : {},
    quantity: Math.min(99, Math.max(1, Math.floor(quantity))),
  };
}

export function sanitizeCartForMenu(lines, itemsFlat) {
  if (!itemsFlat || itemsFlat.size === 0) return { lines: [], removedCount: 0 };
  const rawCount = Array.isArray(lines) ? lines.length : 0;
  const out = [];
  for (const raw of lines || []) {
    const line = normalizePersistedCartLine(raw);
    if (!line || !itemsFlat.has(line.itemId)) continue;
    out.push(line);
  }
  return { lines: out, removedCount: Math.max(0, rawCount - out.length) };
}

export function readPersistedCheckout(menuId) {
  if (typeof window === "undefined" || !menuId) return null;
  try {
    const raw = window.sessionStorage.getItem(checkoutStorageKey(menuId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function writePersistedCheckout(menuId, fields) {
  if (typeof window === "undefined" || !menuId) return;
  try {
    if (!fields || typeof fields !== "object") {
      window.sessionStorage.removeItem(checkoutStorageKey(menuId));
      return;
    }
    window.sessionStorage.setItem(checkoutStorageKey(menuId), JSON.stringify(fields));
  } catch {
    /* sessionStorage may be disabled */
  }
}

export function clearPersistedCheckout(menuId) {
  writePersistedCheckout(menuId, null);
}
