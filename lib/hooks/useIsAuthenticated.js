"use client";

import { useSyncExternalStore } from "react";
import { isAuthenticated } from "../auth";

function subscribeAuth(onStoreChange) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("safrah-auth-change", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("safrah-auth-change", onStoreChange);
  };
}

function getAuthSnapshot() {
  return isAuthenticated();
}

function getServerAuthSnapshot() {
  return false;
}

/** Client auth flag without setState-in-effect. */
export function useIsAuthenticated() {
  return useSyncExternalStore(subscribeAuth, getAuthSnapshot, getServerAuthSnapshot);
}
