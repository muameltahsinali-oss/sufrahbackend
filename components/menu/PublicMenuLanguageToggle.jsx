"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import { useLocaleStore } from "../../store/localeStore";
import { normalizeAppLocale } from "../../lib/i18n/localeUtils";
import { readMenuLocale, writeMenuLocale } from "../../lib/menu/menuLocaleStorage";
import { isLocaleEnabled } from "../../lib/menu/languages";

const LOCALE_META = {
  ar: { native: "العربية", short: "AR" },
  en: { native: "English", short: "EN" },
  ku: { native: "کوردی", short: "KU" },
};

function GlobeIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function CheckIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M5 12.5 9.5 17 19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Guest language switcher — polished for public menu (glass pill / segmented).
 * @param {{ menuId?: string|number, languages?: object, className?: string, tone?: 'light'|'dark'|'neon' }} props
 */
export default function PublicMenuLanguageToggle({ menuId, languages, className, tone = "light" }) {
  const { t } = useI18n();
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const enabled = useMemo(
    () => (Array.isArray(languages?.enabled) ? languages.enabled.map(normalizeAppLocale) : ["ar", "en", "ku"]),
    [languages?.enabled],
  );
  const enabledKey = useMemo(() => enabled.join(","), [enabled]);
  const showSwitcher = languages?.showSwitcher !== false;

  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const wrapperRef = useRef(null);
  const switchTimerRef = useRef(null);

  const isDark = tone === "dark" || tone === "neon";
  const current = normalizeAppLocale(locale);
  const currentMeta = LOCALE_META[current] ?? LOCALE_META.ar;

  useEffect(() => {
    if (!menuId) return;
    const active = normalizeAppLocale(locale);
    if (isLocaleEnabled(languages, active)) return;
    const stored = readMenuLocale(menuId);
    const defaultLocale = normalizeAppLocale(languages?.default ?? "ar");
    const next = stored && isLocaleEnabled(languages, stored) ? stored : defaultLocale;
    if (isLocaleEnabled(languages, next)) setLocale(next);
  }, [menuId, languages, languages?.default, enabledKey, locale, setLocale]);

  useEffect(() => {
    if (!menuId || !isLocaleEnabled(languages, locale)) return;
    writeMenuLocale(menuId, locale);
  }, [menuId, locale, languages]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    }
    function onEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  useEffect(() => () => {
    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
  }, []);

  function pickLocale(next) {
    const normalized = normalizeAppLocale(next);
    if (normalized === current || switching) return;
    setSwitching(true);
    setOpen(false);
    setLocale(normalized);
    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    switchTimerRef.current = setTimeout(() => setSwitching(false), 320);
  }

  if (!showSwitcher || enabled.length <= 1) return null;

  const shell = cn(
    "inline-flex items-center gap-0.5 rounded-full border p-0.5 shadow-lg backdrop-blur-xl transition",
    isDark
      ? "border-white/15 bg-zinc-900/75 text-white shadow-black/30"
      : "border-black/5 bg-white/90 text-zinc-900 shadow-black/10",
    className,
  );

  const optionBase = cn(
    "relative flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition sm:min-h-[42px] sm:px-3.5 sm:text-sm",
    isDark ? "text-white/80 hover:text-white" : "text-zinc-600 hover:text-zinc-900",
  );

  const optionActive = cn(
    "shadow-sm",
    isDark ? "bg-white text-zinc-900" : "bg-zinc-900 text-white",
  );

  if (enabled.length === 2) {
    return (
      <div
        className={shell}
        role="group"
        aria-label={t("menu.lang.toggle")}
        aria-busy={switching}
      >
        {enabled.map((loc) => {
          const active = loc === current;
          const meta = LOCALE_META[loc] ?? LOCALE_META.ar;
          return (
            <button
              key={loc}
              type="button"
              onClick={() => pickLocale(loc)}
              disabled={switching}
              aria-pressed={active}
              className={cn(optionBase, active && optionActive, switching && !active && "opacity-60")}
            >
              <span className={cn("hidden sm:inline", active && (isDark ? "text-zinc-900" : "text-white"))}>
                {meta.native}
              </span>
              <span className={cn("sm:hidden", active && (isDark ? "text-zinc-900" : "text-white"))}>{meta.short}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className={cn("relative inline-flex", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={switching}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("menu.lang.toggle")}
        className={cn(
          "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold shadow-lg backdrop-blur-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          isDark
            ? "border-white/15 bg-zinc-900/75 text-white shadow-black/30 focus-visible:ring-white/30"
            : "border-black/5 bg-white/90 text-zinc-900 shadow-black/10 focus-visible:ring-zinc-900/20",
          switching && "opacity-80",
        )}
      >
        {switching ? (
          <span
            className={cn(
              "h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent",
              isDark ? "text-white/70" : "text-zinc-500",
            )}
            aria-hidden="true"
          />
        ) : (
          <GlobeIcon className="h-4 w-4 shrink-0 opacity-80" />
        )}
        <span className="max-w-[7rem] truncate">{currentMeta.native}</span>
        <span
          className={cn(
            "text-[10px] font-bold uppercase tracking-wide opacity-60",
            isDark ? "text-white/70" : "text-zinc-500",
          )}
        >
          {currentMeta.short}
        </span>
        <svg
          viewBox="0 0 20 20"
          className={cn("h-4 w-4 shrink-0 opacity-60 transition", open && "rotate-180")}
          fill="none"
          aria-hidden="true"
        >
          <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label={t("menu.lang.toggle")}
          className={cn(
            "absolute end-0 top-[calc(100%+0.5rem)] z-50 min-w-[11rem] overflow-hidden rounded-2xl border p-1.5 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200",
            isDark ? "border-white/10 bg-zinc-900/95 text-white" : "border-black/5 bg-white/95 text-zinc-900",
          )}
        >
          {enabled.map((loc) => {
            const active = loc === current;
            const meta = LOCALE_META[loc] ?? LOCALE_META.ar;
            return (
              <button
                key={loc}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => pickLocale(loc)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-medium transition",
                  active
                    ? isDark
                      ? "bg-white/15 text-white"
                      : "bg-zinc-900 text-white"
                    : isDark
                      ? "text-white/85 hover:bg-white/10"
                      : "text-zinc-700 hover:bg-zinc-100",
                )}
              >
                <span className="flex flex-col gap-0.5">
                  <span>{meta.native}</span>
                  <span className={cn("text-[10px] font-bold uppercase tracking-wider", active ? "opacity-70" : "opacity-45")}>
                    {meta.short}
                  </span>
                </span>
                {active ? <CheckIcon className="h-4 w-4 shrink-0 opacity-90" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
