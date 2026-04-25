"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { useI18n } from "../../lib/i18n/useI18n";

export function LanguageToggle({ className, variant = "segmented" }) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(event) {
      if (!wrapperRef.current?.contains(event.target)) {
        setOpen(false);
      }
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
          <div
            role="menu"
            className="absolute end-0 top-full z-40 mt-2 min-w-[9rem] rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl"
          >
            <button
              type="button"
              onClick={() => {
                setLocale("en");
                setOpen(false);
              }}
              role="menuitem"
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition",
                locale === "en" ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-zinc-100",
              )}
            >
              <span>{t("lang.en")}</span>
              {locale === "en" ? <span>✓</span> : null}
            </button>
            <button
              type="button"
              onClick={() => {
                setLocale("ar");
                setOpen(false);
              }}
              role="menuitem"
              className={cn(
                "mt-1 flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition",
                locale === "ar" ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-zinc-100",
              )}
            >
              <span>{t("lang.ar")}</span>
              {locale === "ar" ? <span>✓</span> : null}
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn("inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-100/80 p-0.5", className)}
      role="group"
      aria-label={t("lang.toggle")}
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={cn(
          "min-h-10 min-w-[4.5rem] rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm",
          locale === "en"
            ? "bg-white text-zinc-900 shadow-sm"
            : "text-zinc-600 hover:text-zinc-900",
        )}
        aria-pressed={locale === "en"}
      >
        {t("lang.en")}
      </button>
      <button
        type="button"
        onClick={() => setLocale("ar")}
        className={cn(
          "min-h-10 min-w-[4.5rem] rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm",
          locale === "ar"
            ? "bg-white text-zinc-900 shadow-sm"
            : "text-zinc-600 hover:text-zinc-900",
        )}
        aria-pressed={locale === "ar"}
      >
        {t("lang.ar")}
      </button>
    </div>
  );
}
