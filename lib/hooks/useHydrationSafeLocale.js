"use client";

import { useSyncExternalStore } from "react";

function subscribeClientReady() {
  return () => {};
}

function getClientReadySnapshot() {
  return true;
}

function getClientReadyServerSnapshot() {
  return false;
}

/**
 * Locale for number/currency formatting that matches SSR on the first client paint.
 * Zustand `persist` rehydrates from localStorage and can disagree with the server default,
 * which causes hydration mismatches (e.g. 24 IQD vs ٢٤ IQD).
 */
export function useHydrationSafeLocale(storeLocale) {
  const isClient = useSyncExternalStore(subscribeClientReady, getClientReadySnapshot, getClientReadyServerSnapshot);
  if (!isClient) return "en";
  const loc = String(storeLocale || "en");
  if (loc === "ar" || loc === "ku") return "ar";
  return "en";
}
