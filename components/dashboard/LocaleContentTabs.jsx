"use client";

import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

const LOCALE_LABEL_KEYS = { en: "lang.en", ar: "lang.ar", ku: "lang.ku" };

const STATUS_DOT = {
  complete: "bg-emerald-500",
  partial: "bg-amber-500",
  empty: "bg-zinc-300",
};

/**
 * Language tabs for editing translated content fields.
 * @param {{ enabledLocales?: string[], activeLocale?: string, onChange?: (loc: string) => void, primaryLocale?: string, localeStatuses?: Record<string, 'complete'|'partial'|'empty'>, className?: string }} props
 */
export default function LocaleContentTabs({
  enabledLocales,
  activeLocale,
  onChange,
  primaryLocale,
  localeStatuses,
  className,
}) {
  const { t } = useI18n();
  const locales = Array.isArray(enabledLocales) && enabledLocales.length ? enabledLocales : ["ar"];

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="text-xs font-medium text-zinc-500">{t("menu.contentTab")}:</span>
      {locales.map((loc) => {
        const active = activeLocale === loc;
        const isPrimary = loc === primaryLocale;
        const status = localeStatuses?.[loc] ?? (isPrimary ? "complete" : "empty");
        return (
          <button
            key={loc}
            type="button"
            onClick={() => onChange(loc)}
            title={t(`translation.locale.${status}`)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition",
              active ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200",
            )}
          >
            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", STATUS_DOT[status] ?? STATUS_DOT.empty)} aria-hidden="true" />
            {t(LOCALE_LABEL_KEYS[loc] || "lang.en")}
            {isPrimary ? " *" : ""}
          </button>
        );
      })}
    </div>
  );
}
