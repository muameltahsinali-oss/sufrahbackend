"use client";

import { useEffect, useState } from "react";
import { useLocaleStore } from "../../store/localeStore";

/** Sets <html lang> and dir for accessibility + RTL layout. */
export function LocaleAttributes() {
  const locale = useLocaleStore((s) => s.locale);
  const [hydrated, setHydrated] = useState(() =>
    useLocaleStore.persist.hasHydrated(),
  );

  useEffect(() => {
    if (hydrated) return;
    const unsub = useLocaleStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    return unsub;
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.lang = locale === "ar" ? "ar" : "en";
    root.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale, hydrated]);

  return null;
}
