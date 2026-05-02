"use client";

import { useEffect, useState } from "react";

/**
 * Locale for number/currency formatting that matches SSR on the first client paint.
 * Zustand `persist` rehydrates from localStorage and can disagree with the server default,
 * which causes hydration mismatches (e.g. 24 IQD vs ٢٤ IQD).
 */
export function useHydrationSafeLocale(storeLocale) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return "en";
  return storeLocale === "ar" ? "ar" : "en";
}
