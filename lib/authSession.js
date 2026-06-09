import { clearSessionCookie, setRoleCookie } from "./authCookie";

const AUTH_USER_KEY = "safrah_auth_user_v1";

export function getAuthUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function setAuthUser(user) {
  if (typeof window === "undefined") return;
  try {
    if (!user) {
      window.localStorage.removeItem(AUTH_USER_KEY);
      return;
    }
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    setRoleCookie(user.role);
  } catch {
    // ignore storage issues
  }
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem("safrah_api_token_v1");
    window.localStorage.removeItem(AUTH_USER_KEY);
    clearSessionCookie();
  } catch {
    // ignore storage issues
  }
}
