"use client";

import { useState } from "react";
import { Bell, ArrowRight, Search } from "lucide-react";
import { mallGlassBtn } from "./mallClasses";

/**
 * @param {"mall"|"restaurant"} variant
 */
export default function MallHero({
  variant = "mall",
  compact = false,
  cover,
  logo,
  title,
  subtitle,
  onAnnouncementsClick,
  announcementsCount = 0,
  announcementsAriaLabel,
  onBack,
  onSearch,
  backAriaLabel,
  searchAriaLabel,
  topStart,
  status,
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const initials = title ? String(title).substring(0, 2) : "NA";

  return (
    <div className="relative">
      <div
        className={`relative overflow-hidden bg-slate-900 ${compact ? "h-44 sm:h-48" : "h-52 sm:h-56"}`}
      >
        {cover ? (
          <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/50 to-slate-900/20" />
        <div className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-50 to-transparent ${compact ? "h-12" : "h-16"}`} />

        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-3">
          {variant === "restaurant" ? (
            <button
              type="button"
              onClick={onBack}
              className={mallGlassBtn}
              aria-label={backAriaLabel}
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : topStart ? (
            topStart
          ) : (
            <span className="h-10 w-10" aria-hidden />
          )}

          {variant === "restaurant" ? (
            <button
              type="button"
              onClick={onSearch}
              className={mallGlassBtn}
              aria-label={searchAriaLabel}
            >
              <Search className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onAnnouncementsClick}
              className={`relative ${mallGlassBtn}`}
              aria-label={announcementsAriaLabel}
            >
              <Bell className="h-5 w-5" />
              {announcementsCount > 0 ? (
                <span className="absolute top-1.5 end-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-slate-900/30" />
              ) : null}
            </button>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-4">
          <div className="mx-auto flex max-w-lg items-end gap-3">
            <div
              className={`shrink-0 overflow-hidden rounded-2xl border-4 border-white/95 bg-white shadow-lg ring-1 ring-black/5 ${
                compact ? "h-16 w-16" : "h-[4.5rem] w-[4.5rem]"
              }`}
            >
              {logo && !logoFailed ? (
                <img
                  src={logo}
                  alt={title || ""}
                  className="h-full w-full object-contain p-1"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-brand/10 text-sm font-bold text-brand">
                  {initials}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 pb-0.5 text-start">
              <h1 className="truncate text-lg font-extrabold text-white drop-shadow-md sm:text-xl">{title}</h1>
              {status ? (
                <span
                  className={`mt-1.5 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    status.tone === "open"
                      ? "bg-emerald-500/90 text-white"
                      : status.tone === "soon"
                        ? "bg-amber-500/90 text-white"
                        : "bg-slate-600/80 text-white"
                  }`}
                >
                  {status.text}
                </span>
              ) : null}
              {subtitle && !status ? (
                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-white/85">{subtitle}</p>
              ) : null}
              {subtitle && status ? (
                <p className="mt-1 line-clamp-1 text-[11px] text-white/75">{subtitle}</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
