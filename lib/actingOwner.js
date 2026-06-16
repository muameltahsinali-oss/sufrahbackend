const OWNER_KEY = "safrah.actingOwnerId";
const TOKEN_KEY = "safrah.impersonationToken";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.sessionStorage !== "undefined";
}

export function getActingOwnerId() {
  if (!canUseStorage()) return "";
  return String(window.sessionStorage.getItem(OWNER_KEY) || "").trim();
}

export function getImpersonationToken() {
  if (!canUseStorage()) return "";
  return String(window.sessionStorage.getItem(TOKEN_KEY) || "").trim();
}

export function setActingOwnerId(ownerId) {
  if (!canUseStorage()) return;
  const next = String(ownerId || "").trim();
  if (!next) {
    window.sessionStorage.removeItem(OWNER_KEY);
    return;
  }
  window.sessionStorage.setItem(OWNER_KEY, next);
}

export function setImpersonationSession({ ownerId, token }) {
  if (!canUseStorage()) return;
  if (ownerId) window.sessionStorage.setItem(OWNER_KEY, String(ownerId));
  if (token) {
    window.sessionStorage.setItem(TOKEN_KEY, String(token));
  } else {
    window.sessionStorage.removeItem(TOKEN_KEY);
  }
}

export function clearActingOwnerId() {
  if (!canUseStorage()) return;
  window.sessionStorage.removeItem(OWNER_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
}
