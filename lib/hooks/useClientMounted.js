"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** True after client hydration; false on server. Avoids setState-in-effect for mount gates. */
export function useClientMounted() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}
