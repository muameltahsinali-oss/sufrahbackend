"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Bell, Home, Receipt } from "lucide-react";
import MallThemeStyles from "./MallThemeStyles";
import MallGuestOrdersSheet from "./MallGuestOrdersSheet";
import { getLastMallOrderTracking, logMallEvent, operatingStatusLabel } from "./mallExperienceUtils";
import { useMallDiscovery } from "./useMallDiscovery";
import { useMallAnnouncementsPush, requestMallNotificationPermission } from "./useMallAnnouncementsPush";

export default function MallListExperience({ mall }) {
  const {
    name = "المول",
    cover_image = null,
    logo = null,
    categories = [],
    slug,
  } = mall || {};

  const announcements = Array.isArray(mall?.announcements) ? mall.announcements : [];
  const featuredRestaurant = mall?.featured_restaurant || null;
  const themeColor = mall?.settings?.theme_color || mall?.settings?.themeColor;

  const [announcementsOpen, setAnnouncementsOpen] = useState(false);
  const [guestOrdersOpen, setGuestOrdersOpen] = useState(false);
  const [lastOrderTracking, setLastOrderTracking] = useState(null);

  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    filteredMenus,
    geoSortActive,
  } = useMallDiscovery(mall);

  useMallAnnouncementsPush(slug, announcements);

  useEffect(() => {
    setLastOrderTracking(getLastMallOrderTracking());
  }, []);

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
        <button
          type="button"
          onClick={async () => {
            await requestMallNotificationPermission();
            setAnnouncementsOpen(true);
          }}
          className="relative p-2 text-slate-600"
          aria-label="الإعلانات"
        >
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
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن مطعم أو طبق..."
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
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                selectedCategory === "all"
                  ? "border-brand/30 bg-brand/10 text-brand"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              الكل
            </button>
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

        {geoSortActive ? (
          <p className="text-[10px] font-semibold text-emerald-600">المطاعم مرتبة حسب القرب من موقعك</p>
        ) : null}

        <div className="space-y-3">
          {filteredMenus.map((menu) => {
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

        {filteredMenus.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-slate-100">
            <p className="text-sm font-semibold text-slate-500">لا توجد مطاعم مطابقة لبحثك</p>
          </div>
        ) : null}
      </main>

      <MallGuestOrdersSheet mallSlug={slug} open={guestOrdersOpen} onClose={() => setGuestOrdersOpen(false)} />

      {announcementsOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl" dir="rtl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">إعلانات المول</h3>
              <button type="button" onClick={() => setAnnouncementsOpen(false)} className="text-sm font-semibold text-slate-500">
                إغلاق
              </button>
            </div>
            {announcements.length === 0 ? (
              <p className="text-sm text-slate-500">لا توجد إعلانات حالياً.</p>
            ) : (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                {announcements.map((ann) => (
                  <div key={ann.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <h4 className="text-sm font-bold text-slate-900">{ann.title}</h4>
                    {ann.body ? <p className="mt-1 text-xs text-slate-600 leading-relaxed">{ann.body}</p> : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-2 pb-safe z-50">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <Link href={`/mall/${slug}`} className="flex flex-col items-center p-2 text-brand">
            <Home className="w-6 h-6 mb-1" />
            <span className="text-[10px] font-bold">الرئيسية</span>
          </Link>
          {lastOrderTracking ? (
            <Link href={`/mall/order/${encodeURIComponent(lastOrderTracking)}`} className="flex flex-col items-center p-2 text-slate-500">
              <Receipt className="w-6 h-6 mb-1" />
              <span className="text-[10px] font-bold">طلباتي</span>
            </Link>
          ) : (
            <button type="button" onClick={() => setGuestOrdersOpen(true)} className="flex flex-col items-center p-2 text-slate-500">
              <Receipt className="w-6 h-6 mb-1" />
              <span className="text-[10px] font-bold">طلباتي</span>
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
