import { clearSessionCookie, setSessionCookie } from "./authCookie";

const TOKEN_KEY = "safrah_api_token_v1";

export function getToken() {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  try {
    if (!token) {
      window.localStorage.removeItem(TOKEN_KEY);
      clearSessionCookie();
      return;
    }
    window.localStorage.setItem(TOKEN_KEY, String(token));
    setSessionCookie();
  } catch {
    // ignore storage issues
  }
}

