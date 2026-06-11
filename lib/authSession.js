import { clearSessionCookie, setRoleCookie } from "./authCookie";
import {
  clearStoredAuthUser,
  readStoredAuthUser,
  readStoredAuthUserId,
  writeStoredAuthUser,
} from "./authUserStorage";
import { resetSessionClientState } from "./resetSessionClientState";

export function getAuthUser() {
  return readStoredAuthUser();
}

export function setAuthUser(user) {
  if (typeof window === "undefined") return;
  const prevId = readStoredAuthUserId();
  const nextId = user?.id != null ? String(user.id) : "";
  if (prevId && nextId && prevId !== nextId) {
    resetSessionClientState();
  }
  try {
    writeStoredAuthUser(user);
    if (user?.role) setRoleCookie(user.role);
  } catch {
    // ignore storage issues
  }
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  resetSessionClientState();
  try {
    window.localStorage.removeItem("safrah_api_token_v1");
    clearStoredAuthUser();
    clearSessionCookie();
  } catch {
    // ignore storage issues
  }
}
