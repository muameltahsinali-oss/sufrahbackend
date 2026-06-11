const AUTH_USER_KEY = "safrah_auth_user_v1";

export function readStoredAuthUser() {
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

export function readStoredAuthUserId() {
  const user = readStoredAuthUser();
  return user?.id != null ? String(user.id) : "";
}

export function writeStoredAuthUser(user) {
  if (typeof window === "undefined") return;
  try {
    if (!user) {
      window.localStorage.removeItem(AUTH_USER_KEY);
      return;
    }
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  } catch {
    // ignore storage issues
  }
}

export function clearStoredAuthUser() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // ignore storage issues
  }
}
