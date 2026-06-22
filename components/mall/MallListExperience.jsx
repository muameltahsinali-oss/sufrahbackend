"use client";

import { useState, useMemo, useCallback } from "react";
import { Search, Bell, X } from "lucide-react";
import MallThemeStyles from "./MallThemeStyles";
import MallGuestOrdersSheet from "./MallGuestOrdersSheet";
import MallRestaurantCard from "./MallRestaurantCard";
import MallBottomNav from "./MallBottomNav";
import MallAnnouncementsPanel from "./MallAnnouncementsPanel";
import { getLastMallOrderTracking, logMallEvent, resolveMallAsset } from "./mallExperienceUtils";
import { useMallDiscovery } from "./useMallDiscovery";
import { useMallAnnouncementsPush, requestMallNotificationPermission } from "./useMallAnnouncementsPush";
import { useI18n } from "../../lib/i18n/useI18n";

export default function MallListExperience({ mall }) {
  const { t } = useI18n();
  const {
    name = t("mall.public.defaultName"),
    cover_image = null,
    logo = null,
    categories = [],
    slug,
  } = mall || {};

  const announcements = useMemo(
    () => (Array.isArray(mall?.announcements) ? mall.announcements : []),
    [mall],
  );
  const featuredRestaurant = mall?.featured_restaurant || null;
  const themeColor = mall?.settings?.theme_color || mall?.settings?.themeColor;
  const popularIds = useMemo(() => {
    const list = Array.isArray(mall?.popular_restaurants) ? mall.popular_restaurants : [];
    return new Set(list.map((m) => String(m.id)));
  }, [mall?.popular_restaurants]);

  const [announcementsOpen, setAnnouncementsOpen] = useState(false);
  const [guestOrdersOpen, setGuestOrdersOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [lastOrderTracking] = useState(() =>
    typeof window !== "undefined" ? getLastMallOrderTracking() : null,
  );

  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    openNowOnly,
    setOpenNowOnly,
    filteredMenus,
    geoSortActive,
  } = useMallDiscovery(mall);

  useMallAnnouncementsPush(slug, announcements);

  const openAnnouncements = useCallback(async () => {
    await requestMallNotificationPermission();
    setAnnouncementsOpen(true);
  }, []);

  const mallLogo = resolveMallAsset(logo);
  const mallCover = resolveMallAsset(cover_image);
  const overlayOpen = guestOrdersOpen || announcementsOpen;

  return (
    <div className="min-h-screen bg-zinc-50 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] font-sans text-slate-900 mall-theme" dir="rtl">
      <MallThemeStyles color={themeColor} />

      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {mallLogo && !logoFailed ? (
              <img
                src={mallLogo}
                alt={name}
                className="h-9 w-9 shrink-0 rounded-xl object-contain p-0.5 ring-1 ring-slate-100"
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-[10px] font-bold text-brand ring-1 ring-slate-100">
                {name.substring(0, 2)}
              </div>
            )}
            <h1 className="truncate text-sm font-extrabold text-slate-900">{name}</h1>
          </div>
          <button
            type="button"
            onClick={openAnnouncements}
            className="relative rounded-full p-2 text-slate-600 transition hover:bg-slate-100"
            aria-label={t("mall.public.announcements")}
          >
            <Bell className="h-5 w-5" />
            {announcements.length > 0 ? (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full border border-white bg-red-500" />
            ) : null}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-lg space-y-4 px-4 py-4">
        {mallCover ? (
          <div className="h-36 overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200/80">
            <img src={mallCover} alt="" className="h-full w-full object-cover" />
          </div>
        ) : null}

        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("mall.public.searchPlaceholder")}
            className="w-full rounded-2xl border border-slate-200 bg-white py-3 pr-9 pl-3 text-sm shadow-sm focus:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {featuredRestaurant ? (
          <MallRestaurantCard
            menu={featuredRestaurant}
            mallSlug={slug}
            variant="row"
            isFeatured
            onClick={() => logMallEvent(slug, "featured_restaurant_click", { menu_id: featuredRestaurant.id, source: "list_banner" })}
          />
        ) : null}

        <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar -mx-4 px-4">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
              selectedCategory === "all"
                ? "bg-brand text-white shadow-sm"
                : "bg-white text-slate-600 ring-1 ring-slate-200"
            }`}
          >
            {t("mall.public.allCategories")}
          </button>
          <button
            type="button"
            onClick={() => setOpenNowOnly((v) => !v)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
              openNowOnly
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-white text-slate-600 ring-1 ring-slate-200"
            }`}
          >
            {t("mall.public.openNow")}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                selectedCategory === cat.id
                  ? "bg-brand text-white shadow-sm"
                  : "bg-white text-slate-600 ring-1 ring-slate-200"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {geoSortActive ? (
          <p className="text-[10px] font-semibold text-emerald-600">{t("mall.public.sortedByDistance")}</p>
        ) : null}

        <div className="space-y-2">
          {filteredMenus.map((menu) => (
            <MallRestaurantCard
              key={menu.id}
              menu={menu}
              mallSlug={slug}
              variant="row"
              isSponsored={Boolean(menu.is_sponsored)}
              isPopular={popularIds.has(String(menu.id))}
              onClick={() => logMallEvent(slug, menu.is_sponsored ? "sponsored_restaurant_click" : "restaurant_discovery_source", { menu_id: menu.id, source: "list" })}
            />
          ))}
        </div>

        {filteredMenus.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-10 text-center">
            <p className="text-sm font-semibold text-slate-500">{t("mall.public.noRestaurants")}</p>
            <button
              type="button"
              onClick={() => { setSearchQuery(""); setSelectedCategory("all"); setOpenNowOnly(false); }}
              className="mt-3 text-sm font-bold text-brand"
            >
              {t("mall.public.showAllRestaurants")}
            </button>
          </div>
        ) : null}
      </main>

      <MallGuestOrdersSheet mallSlug={slug} menus={mall?.menus || []} open={guestOrdersOpen} onClose={() => setGuestOrdersOpen(false)} />
      <MallAnnouncementsPanel open={announcementsOpen} onClose={() => setAnnouncementsOpen(false)} announcements={announcements} />

      {!overlayOpen ? (
        <MallBottomNav
          mallSlug={slug}
          lastOrderTracking={lastOrderTracking}
          onOrdersClick={() => setGuestOrdersOpen(true)}
          onAnnouncementsClick={openAnnouncements}
          announcementsCount={announcements.length}
          activeTab="home"
        />
      ) : null}

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
