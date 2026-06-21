"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { useI18n } from "../../lib/i18n/useI18n";
import { APP_LOCALES, normalizeAppLocale } from "../../lib/i18n/localeUtils";

const LOCALE_LABEL_KEYS = {
  en: "lang.en",
  ar: "lang.ar",
  ku: "lang.ku",
};

/**
 * @param {object} props
 * @param {string} [props.className]
 * @param {'segmented' | 'icon'} [props.variant]
 * @param {string[] | null} [props.enabledLocales] — when set, only these locales appear
 */
export function LanguageToggle({ className, variant = "segmented", enabledLocales = null }) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const locales = (Array.isArray(enabledLocales) && enabledLocales.length ? enabledLocales : APP_LOCALES).map((l) =>
    normalizeAppLocale(l),
  );

  useEffect(() => {
    if (!open) return;
    function onClickOutside(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    }
    function onEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  function LocaleButton({ loc, compact = false }) {
    const active = locale === loc;
    return (
      <button
        type="button"
        onClick={() => {
          setLocale(loc);
          setOpen(false);
        }}
        role={compact ? "menuitem" : undefined}
        className={cn(
          compact
            ? "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition"
            : "min-h-10 min-w-[4.5rem] rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm",
          compact
            ? active
              ? "bg-zinc-900 text-white"
              : "text-zinc-700 hover:bg-zinc-100"
            : active
              ? "bg-white text-zinc-900 shadow-sm"
              : "text-zinc-600 hover:text-zinc-900",
          compact && "mt-1 first:mt-0",
        )}
        aria-pressed={active}
      >
        <span>{t(LOCALE_LABEL_KEYS[loc] || "lang.en")}</span>
        {compact && active ? <span>✓</span> : null}
      </button>
    );
  }

  if (locales.length <= 1) return null;

  if (variant === "icon") {
    return (
      <div ref={wrapperRef} className={cn("relative inline-flex", className)}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
          aria-haspopup="menu"
          aria-expanded={open ? "true" : "false"}
          aria-label={t("lang.toggle")}
          title={t("lang.toggle")}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
        {open ? (
          <div role="menu" className="absolute end-0 top-full z-40 mt-2 min-w-[9rem] rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl">
            {locales.map((loc) => (
              <LocaleButton key={loc} loc={loc} compact />
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn("inline-flex flex-wrap items-center rounded-xl border border-zinc-200 bg-zinc-100/80 p-0.5", className)}
      role="group"
      aria-label={t("lang.toggle")}
    >
      {locales.map((loc) => (
        <LocaleButton key={loc} loc={loc} />
      ))}
    </div>
  );
}
