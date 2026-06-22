"use client";

import { useEffect, useMemo } from "react";
import { LanguageToggle } from "../ui/LanguageToggle";
import { useLocaleStore } from "../../store/localeStore";
import { normalizeAppLocale } from "../../lib/i18n/localeUtils";
import { readMenuLocale, writeMenuLocale } from "../../lib/menu/menuLocaleStorage";
import { isLocaleEnabled } from "../../lib/menu/languages";

/**
 * Guest language switcher scoped to a menu's enabled locales.
 */
export default function PublicMenuLanguageToggle({ menuId, languages, className, variant = "icon" }) {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const enabled = Array.isArray(languages?.enabled) ? languages.enabled.map(normalizeAppLocale) : ["ar", "en", "ku"];
  const enabledKey = useMemo(() => enabled.join(","), [enabled]);
  const showSwitcher = languages?.showSwitcher !== false;

  useEffect(() => {
    if (!menuId) return;
    const current = normalizeAppLocale(locale);
    if (isLocaleEnabled(languages, current)) return;
    const stored = readMenuLocale(menuId);
    const defaultLocale = normalizeAppLocale(languages?.default ?? "ar");
    const next = stored && isLocaleEnabled(languages, stored) ? stored : defaultLocale;
    if (isLocaleEnabled(languages, next)) setLocale(next);
  }, [menuId, languages, languages?.default, enabledKey, locale, setLocale]);

  useEffect(() => {
    if (!menuId || !isLocaleEnabled(languages, locale)) return;
    writeMenuLocale(menuId, locale);
  }, [menuId, locale, languages]);

  if (!showSwitcher || enabled.length <= 1) return null;

  return <LanguageToggle className={className} variant={variant} enabledLocales={enabled} />;
}
