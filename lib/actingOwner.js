const KEY = "safrah.actingOwnerId";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.sessionStorage !== "undefined";
}

export function getActingOwnerId() {
  if (!canUseStorage()) return "";
  return String(window.sessionStorage.getItem(KEY) || "").trim();
}

export function setActingOwnerId(ownerId) {
  if (!canUseStorage()) return;
  const next = String(ownerId || "").trim();
  if (!next) {
    window.sessionStorage.removeItem(KEY);
    return;
  }
  window.sessionStorage.setItem(KEY, next);
}

export function clearActingOwnerId() {
  if (!canUseStorage()) return;
  window.sessionStorage.removeItem(KEY);
}
