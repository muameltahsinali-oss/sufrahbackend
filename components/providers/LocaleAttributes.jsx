"use client";

import { useEffect, useState } from "react";
import { useLocaleStore } from "../../store/localeStore";

/** Sets <html lang> and dir for accessibility + RTL layout. */
export function LocaleAttributes() {
  const locale = useLocaleStore((s) => s.locale);
  const persistApi = useLocaleStore.persist;
  const [hydrated, setHydrated] = useState(() =>
    persistApi?.hasHydrated?.() ?? true,
  );

  useEffect(() => {
    if (hydrated) return;
    if (!persistApi?.onFinishHydration) {
      setHydrated(true);
      return;
    }
    const unsub = persistApi.onFinishHydration(() => {
      setHydrated(true);
    });
    return unsub;
  }, [hydrated, persistApi]);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.lang = locale === "ar" ? "ar" : "en";
    root.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale, hydrated]);

  return null;
}
