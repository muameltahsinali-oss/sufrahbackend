"use client";

import Link from "next/link";
import { Search, Bell } from "lucide-react";
import MallThemeStyles from "./MallThemeStyles";
import { logMallEvent, operatingStatusLabel } from "./mallExperienceUtils";

export default function MallListExperience({ mall }) {
  const {
    name = "المول",
    cover_image = null,
    logo = null,
    categories = [],
    menus = [],
    slug,
  } = mall || {};

  const announcements = Array.isArray(mall?.announcements) ? mall.announcements : [];
  const featuredRestaurant = mall?.featured_restaurant || null;
  const themeColor = mall?.settings?.theme_color || mall?.settings?.themeColor;

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-24 font-sans text-slate-900 mall-theme" dir="rtl">
      <MallThemeStyles color={themeColor} />
      <header className="bg-white px-4 py-3 sticky top-0 z-40 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {logo ? (
            <img src={logo} alt={name} className="h-9 w-9 object-contain rounded-lg" />
          ) : null}
          <h1 className="text-sm font-bold text-slate-900">{name}</h1>
        </div>
        <button type="button" className="relative p-2 text-slate-600" aria-label="الإعلانات">
          <Bell className="w-5 h-5" />
          {announcements.length > 0 ? (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white" />
          ) : null}
        </button>
      </header>

      <main className="max-w-md mx-auto px-4 py-4 space-y-4">
        {cover_image ? (
          <div className="rounded-2xl overflow-hidden h-36">
            <img src={cover_image} alt="" className="w-full h-full object-cover" />
          </div>
        ) : null}

        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            readOnly
            placeholder="ابحث عن مطعم..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-9 pl-3 text-sm"
          />
        </div>

        {featuredRestaurant ? (
          <Link
            href={`/${featuredRestaurant.slug}?mall=${slug}`}
            onClick={() => logMallEvent(slug, "featured_restaurant_click", { menu_id: featuredRestaurant.id, source: "list_banner" })}
            className="block rounded-2xl border border-brand/20 bg-brand/5 p-4"
          >
            <p className="text-[10px] font-bold text-brand uppercase">مطعم مميز</p>
            <p className="mt-1 text-base font-bold text-slate-900">{featuredRestaurant.featured_title || featuredRestaurant.name}</p>
          </Link>
        ) : null}

        {categories.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/mall/${slug}/category/${cat.slug}`}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        ) : null}

        <div className="space-y-3">
          {(menus || []).map((menu) => {
            const status = operatingStatusLabel(menu);
            return (
              <Link
                key={menu.id}
                href={`/${menu.slug}?mall=${slug}`}
                onClick={() => logMallEvent(slug, menu.is_sponsored ? "sponsored_restaurant_click" : "restaurant_discovery_source", { menu_id: menu.id, source: "list" })}
                className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm"
              >
                <div className="h-14 w-14 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                  {menu.logo ? (
                    <img src={menu.logo} alt={menu.name} className="h-full w-full object-contain p-1" />
                  ) : (
                    <span className="text-xs font-bold text-slate-400">{menu.name?.slice(0, 2)}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-slate-900 truncate">{menu.name}</h3>
                    {menu.is_sponsored ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">ممول</span>
                    ) : null}
                  </div>
                  {status ? (
                    <p className={`mt-0.5 text-xs font-medium ${status.tone === "open" ? "text-emerald-600" : status.tone === "soon" ? "text-amber-600" : "text-slate-400"}`}>
                      {status.text}
                    </p>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
