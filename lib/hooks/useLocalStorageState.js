import { useState } from "react";

/**
 * Synced state with localStorage (lazy init). Safe for client-only keys like editor mode.
 */
export function useLocalStorageState(key, fallback) {
  const [value, setValue] = useState(() => {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      return raw != null ? raw : fallback;
    } catch {
      return fallback;
    }
  });

  const setStored = (next) => {
    const v = typeof next === "function" ? next(value) : next;
    setValue(v);
    try {
      window.localStorage.setItem(key, String(v));
    } catch {
      // ignore
    }
  };

  return [value, setStored];
}
