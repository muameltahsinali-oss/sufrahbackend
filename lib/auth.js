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

