"use client";

import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

const LOCALE_LABEL_KEYS = { en: "lang.en", ar: "lang.ar", ku: "lang.ku" };

/**
 * Language tabs for editing translated content fields.
 */
export default function LocaleContentTabs({ enabledLocales, activeLocale, onChange, primaryLocale, className }) {
  const { t } = useI18n();
  const locales = Array.isArray(enabledLocales) && enabledLocales.length ? enabledLocales : ["ar"];

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="text-xs font-medium text-zinc-500">{t("menu.contentTab")}:</span>
      {locales.map((loc) => {
        const active = activeLocale === loc;
        const isPrimary = loc === primaryLocale;
        return (
          <button
            key={loc}
            type="button"
            onClick={() => onChange(loc)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold transition",
              active ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200",
            )}
          >
            {t(LOCALE_LABEL_KEYS[loc] || "lang.en")}
            {isPrimary ? " *" : ""}
          </button>
        );
      })}
    </div>
  );
}
