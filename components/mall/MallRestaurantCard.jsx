"use client";

import Link from "next/link";
import { ChevronLeft, Sparkles } from "lucide-react";
import { getMenuBrandAssets, operatingStatusLabel } from "./mallExperienceUtils";
import { useI18n } from "../../lib/i18n/useI18n";

/**
 * @param {{
 *   menu: object,
 *   mallSlug: string,
 *   onClick?: () => void,
 *   variant?: "grid" | "row",
 *   isSponsored?: boolean,
 *   isFeatured?: boolean,
 *   isPopular?: boolean,
 * }} props
 */
export default function MallRestaurantCard({
  menu,
  mallSlug,
  onClick,
  variant = "grid",
  isSponsored = false,
  isFeatured = false,
  isPopular = false,
}) {
  const { t } = useI18n();
  const { logo, cover } = getMenuBrandAssets(menu);
  const status = operatingStatusLabel(menu);
  const initials = menu?.name ? String(menu.name).substring(0, 2) : "NA";

  const statusColor =
    status?.tone === "open"
      ? "text-emerald-300"
      : status?.tone === "soon"
        ? "text-amber-300"
        : "text-white/70";

  if (variant === "row") {
    const thumb = cover || logo;
    return (
      <Link
        href={`/${menu.slug}?mall=${mallSlug}`}
        onClick={onClick}
        className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-100">
          {thumb ? (
            <img src={thumb} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-xs font-bold text-slate-400">{initials}</span>
          )}
          {logo && cover ? (
            <div className="absolute bottom-0.5 right-0.5 h-6 w-6 overflow-hidden rounded-md border border-white bg-white shadow-sm">
              <img src={logo} alt="" className="h-full w-full object-cover" />
            </div>
          ) : null}
          {status?.tone === "open" ? (
            <span className="absolute left-0.5 top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-bold text-slate-900">{menu.name}</p>
            {isSponsored ? (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">{t("mall.public.sponsored")}</span>
            ) : null}
            {isPopular ? (
              <span className="rounded-full bg-brand/10 px-1.5 py-0.5 text-[9px] font-bold text-brand">{t("mall.public.popular")}</span>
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
        <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-200">
          {cover ? (
            <img
              src={cover}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : logo ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-6">
              <img src={logo} alt={menu.name} className="max-h-full max-w-full object-contain drop-shadow-sm" />
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-lg font-bold text-slate-300">
              {initials}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

          {logo && cover ? (
            <div className="absolute bottom-2 right-2 h-9 w-9 overflow-hidden rounded-xl border-2 border-white bg-white shadow-md">
              <img src={logo} alt="" className="h-full w-full object-cover" />
            </div>
          ) : null}

          {isFeatured ? (
            <span className="absolute left-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-brand px-2 py-0.5 text-[9px] font-bold text-white shadow">
              <Sparkles className="h-3 w-3" />
              {t("mall.public.featured")}
            </span>
          ) : null}
          {isSponsored ? (
            <span className="absolute right-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[9px] font-bold text-white shadow">
              {t("mall.public.sponsored")}
            </span>
          ) : null}
          {isPopular && !isFeatured ? (
            <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold text-slate-800 shadow">
              {t("mall.public.popular")}
            </span>
          ) : null}

          <div className="absolute inset-x-0 bottom-0 p-3">
            <p className="truncate text-sm font-extrabold text-white drop-shadow-sm">{menu.name}</p>
            {status ? (
              <p className={`mt-0.5 text-[10px] font-semibold ${statusColor}`}>{status.text}</p>
            ) : null}
          </div>
        </div>
      </div>
    </Link>
  );
}
