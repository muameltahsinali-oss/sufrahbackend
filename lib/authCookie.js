/** Presence cookie for Next.js middleware (not the API secret). */
export const SESSION_COOKIE_NAME = "safrah_session_v1";
export const ROLE_COOKIE_NAME = "safrah_role_v1";

const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30;

/**
 * Mark an authenticated browser session (client-only).
 */
export function setSessionCookie() {
  if (typeof document === "undefined") return;
  const secure = typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SESSION_COOKIE_NAME}=1; Path=/; Max-Age=${SESSION_MAX_AGE_SEC}; SameSite=Lax${secure}`;
}

export function clearSessionCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
  clearRoleCookie();
}

export function setRoleCookie(role) {
  if (typeof document === "undefined") return;
  const value = String(role || "").trim();
  if (!value) {
    clearRoleCookie();
    return;
  }
  const secure = typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${ROLE_COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; Max-Age=${SESSION_MAX_AGE_SEC}; SameSite=Lax${secure}`;
}

export function clearRoleCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${ROLE_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}
