"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useLocaleStore } from "../../store/localeStore";
import { isRtlLocale, normalizeAppLocale } from "../../lib/i18n/localeUtils";

function subscribeLocaleHydration(onStoreChange) {
  const persistApi = useLocaleStore.persist;
  if (persistApi?.hasHydrated?.()) return () => {};
  if (!persistApi?.onFinishHydration) return () => {};
  return persistApi.onFinishHydration(onStoreChange);
}

function getLocaleHydratedSnapshot() {
  return useLocaleStore.persist?.hasHydrated?.() ?? true;
}

function getLocaleHydratedServerSnapshot() {
  return false;
}

/** Sets <html lang> and dir for accessibility + RTL layout. */
export function LocaleAttributes() {
  const locale = useLocaleStore((s) => s.locale);
  const hydrated = useSyncExternalStore(
    subscribeLocaleHydration,
    getLocaleHydratedSnapshot,
    getLocaleHydratedServerSnapshot,
  );

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const loc = normalizeAppLocale(locale);
    root.lang = loc;
    root.dir = isRtlLocale(loc) ? "rtl" : "ltr";
  }, [locale, hydrated]);

  return null;
}
