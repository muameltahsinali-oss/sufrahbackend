"use client";

import { useEffect } from "react";
import { useLocaleStore } from "../../store/localeStore";

/** Sets <html lang> and dir for accessibility + RTL layout. */
export function LocaleAttributes() {
  const locale = useLocaleStore((s) => s.locale);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale === "ar" ? "ar" : "en";
    root.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  return null;
}
