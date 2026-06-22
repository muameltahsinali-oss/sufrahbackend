"use client";

import Link from "next/link";
import { ChevronLeft, Sparkles } from "lucide-react";
import { getMenuBrandAssets, operatingStatusLabel } from "./mallExperienceUtils";

/**
 * @param {{
 *   menu: object,
 *   mallSlug: string,
 *   onClick?: () => void,
 *   variant?: "grid" | "row",
 *   isSponsored?: boolean,
 *   isFeatured?: boolean,
 * }} props
 */
export default function MallRestaurantCard({
  menu,
  mallSlug,
  onClick,
  variant = "grid",
  isSponsored = false,
  isFeatured = false,
}) {
  const { logo } = getMenuBrandAssets(menu);
  const status = operatingStatusLabel(menu);
  const initials = menu?.name ? String(menu.name).substring(0, 2) : "NA";

  if (variant === "row") {
    return (
      <Link
        href={`/${menu.slug}?mall=${mallSlug}`}
        onClick={onClick}
        className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-50 ring-1 ring-slate-100">
          {logo ? (
            <img src={logo} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-xs font-bold text-slate-400">{initials}</span>
          )}
          {status?.tone === "open" ? (
            <span className="absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-bold text-slate-900">{menu.name}</p>
            {isSponsored ? (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">ممول</span>
            ) : null}
          </div>
          {status ? (
            <p className={`mt-0.5 text-[11px] font-semibold ${
              status.tone === "open" ? "text-emerald-600" : status.tone === "soon" ? "text-amber-600" : "text-slate-400"
            }`}>
              {status.text}
            </p>
          ) : null}
        </div>
        <ChevronLeft className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-brand" />
      </Link>
    );
  }

  return (
    <Link
      href={`/${menu.slug}?mall=${mallSlug}`}
      onClick={onClick}
      className="group block"
    >
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
        <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 p-4">
          {logo ? (
            <img src={logo} alt={menu.name} className="h-full w-full object-contain drop-shadow-sm transition group-hover:scale-105" />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-xl bg-white/80 text-lg font-bold text-slate-300">
              {initials}
            </div>
          )}
          {isFeatured ? (
            <span className="absolute left-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-brand px-2 py-0.5 text-[9px] font-bold text-white shadow">
              <Sparkles className="h-3 w-3" />
              مميز
            </span>
          ) : null}
          {isSponsored ? (
            <span className="absolute right-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[9px] font-bold text-white shadow">
              ممول
            </span>
          ) : null}
        </div>
        <div className="border-t border-slate-100 px-3 py-2.5">
          <p className="truncate text-sm font-bold text-slate-900">{menu.name}</p>
          {status ? (
            <p className={`mt-0.5 text-[11px] font-semibold ${
              status.tone === "open" ? "text-emerald-600" : status.tone === "soon" ? "text-amber-600" : "text-slate-400"
            }`}>
              {status.text}
            </p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
