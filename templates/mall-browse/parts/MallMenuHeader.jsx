"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { resolveAssetUrl } from "../../../lib/api/assetUrl";
import { operatingStatusLabel } from "../../../components/mall/mallExperienceUtils";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function MallMenuHeader({ menu, settings, mallSlug, onSearchClick }) {
  const router = useRouter();
  const { dir, t } = useI18n();

  const logo = resolveAssetUrl(settings?.logo || menu?.settings?.logo);
  const cover = resolveAssetUrl(
    menu?.cover_image || menu?.cover || settings?.cover || settings?.cover_image,
  );
  const status = operatingStatusLabel(menu, t);
  const initials = menu?.name ? String(menu.name).substring(0, 2) : "NA";

  const statusClasses =
    status?.tone === "open"
      ? "bg-emerald-500/90 text-white"
      : status?.tone === "soon"
        ? "bg-amber-500/90 text-white"
        : "bg-slate-600/80 text-white";

  return (
    <header className="relative">
      <div className="relative h-48 overflow-hidden bg-slate-900 sm:h-52">
        {cover ? (
          <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/50 to-slate-900/20" />

        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-3">
          <button
            type="button"
            onClick={() => (mallSlug ? router.push(`/mall/${mallSlug}`) : router.back())}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md transition hover:bg-black/45"
            aria-label="رجوع"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onSearchClick}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md transition hover:bg-black/45"
            aria-label="بحث"
          >
            <Search className="h-5 w-5" />
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-4" dir={dir}>
          <div className="flex items-end gap-3">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-4 border-white/90 bg-white shadow-lg">
              {logo ? (
                <img src={logo} alt={menu?.name || ""} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-brand/10 text-sm font-bold text-brand">
                  {initials}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 pb-0.5">
              <h1 className="truncate text-lg font-extrabold text-white drop-shadow-sm">{menu?.name}</h1>
              {status ? (
                <span className={`mt-1.5 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusClasses}`}>
                  {status.text}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
