"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, Sparkles } from "lucide-react";
import { getMenuBrandAssets, operatingStatusLabel } from "./mallExperienceUtils";
import { useI18n } from "../../lib/i18n/useI18n";

function BrandImage({ src, alt, className, fallback }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return fallback;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function StatusBadge({ status }) {
  if (!status) return null;
  const toneClass =
    status.tone === "open"
      ? "text-emerald-600"
      : status.tone === "soon"
        ? "text-amber-600"
        : "text-slate-400";
  return (
    <p className={`mt-0.5 truncate text-[10px] font-semibold ${toneClass}`}>
      {status.tone === "open" ? (
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {status.text}
        </span>
      ) : (
        status.text
      )}
    </p>
  );
}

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
  const status = operatingStatusLabel(menu, t);
  const initials = menu?.name ? String(menu.name).substring(0, 2) : "NA";

  if (variant === "row") {
    const thumb = cover || logo;
    return (
      <Link
        href={`/${menu.slug}?mall=${mallSlug}`}
        onClick={onClick}
        className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <div className="relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-100">
          <BrandImage
            src={thumb}
            alt=""
            className="h-full w-full object-cover"
            fallback={
              <span className="flex h-full w-full items-center justify-center bg-brand/10 text-xs font-bold text-brand">
                {initials}
              </span>
            }
          />
          {status?.tone === "open" ? (
            <span className="absolute start-0.5 top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          ) : null}
        </div>
        <div className="min-w-0 flex-1 text-start">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="truncate text-sm font-bold text-slate-900">{menu.name}</p>
            {isFeatured ? (
              <span className="shrink-0 rounded-full bg-brand px-1.5 py-0.5 text-[9px] font-bold text-white">{t("mall.public.featured")}</span>
            ) : null}
            {isSponsored ? (
              <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">{t("mall.public.sponsored")}</span>
            ) : null}
            {isPopular && !isFeatured ? (
              <span className="shrink-0 rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-700">{t("mall.public.popular")}</span>
            ) : null}
          </div>
          <StatusBadge status={status} />
        </div>
        <ChevronLeft className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-brand" />
      </Link>
    );
  }

  return (
    <Link href={`/${menu.slug}?mall=${mallSlug}`} onClick={onClick} className="group block h-full">
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
        <div className="relative aspect-[16/10] shrink-0 bg-gradient-to-br from-slate-100 to-slate-200">
          <BrandImage
            src={cover}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
            fallback={
              logo ? (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-6">
                  <BrandImage
                    src={logo}
                    alt={menu.name}
                    className="max-h-full max-w-full object-contain drop-shadow-sm"
                    fallback={
                      <span className="text-lg font-bold text-brand/40">{initials}</span>
                    }
                  />
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-brand/5 text-lg font-bold text-brand/50">
                  {initials}
                </div>
              )
            }
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/35 to-transparent" />

          {isFeatured ? (
            <span className="absolute start-2 top-2 z-10 inline-flex items-center gap-0.5 rounded-full bg-brand px-2 py-0.5 text-[9px] font-bold text-white shadow">
              <Sparkles className="h-3 w-3" />
              {t("mall.public.featured")}
            </span>
          ) : null}
          {isSponsored ? (
            <span className="absolute end-2 top-2 z-10 rounded-full bg-amber-500 px-2 py-0.5 text-[9px] font-bold text-white shadow">
              {t("mall.public.sponsored")}
            </span>
          ) : null}
          {isPopular && !isFeatured && !isSponsored ? (
            <span className="absolute start-2 top-2 z-10 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-slate-800 shadow">
              {t("mall.public.popular")}
            </span>
          ) : null}

          {logo ? (
            <div className="absolute -bottom-5 end-3 z-10 h-12 w-12 overflow-hidden rounded-xl border-[3px] border-white bg-white shadow-md ring-1 ring-slate-200/80">
              <BrandImage
                src={logo}
                alt=""
                className="h-full w-full object-contain p-0.5"
                fallback={
                  <span className="flex h-full w-full items-center justify-center bg-brand/10 text-[10px] font-bold text-brand">
                    {initials}
                  </span>
                }
              />
            </div>
          ) : null}
        </div>

        <div className="flex min-h-[4.5rem] flex-col justify-center px-3 pb-3 pt-7 text-start">
          <p className="line-clamp-2 text-[13px] font-extrabold leading-snug text-slate-900">
            {menu.name}
          </p>
          <StatusBadge status={status} />
        </div>
      </div>
    </Link>
  );
}
