"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import MallRestaurantCard from "./MallRestaurantCard";
import MallGuestOrdersSheet from "./MallGuestOrdersSheet";
import MallAnnouncementsPanel from "./MallAnnouncementsPanel";
import MallBottomNav from "./MallBottomNav";
import MallPageShell from "./shell/MallPageShell";
import MallHero from "./shell/MallHero";
import MallCategoryNav from "./shell/MallCategoryNav";
import MallSearchInput from "./shell/MallSearchInput";
import MallEmptyState from "./shell/MallEmptyState";
import {
  getLastMallOrderTracking,
  logMallEvent,
  resolveMallAsset,
} from "./mallExperienceUtils";
import { useMallAnnouncementsPush, requestMallNotificationPermission } from "./useMallAnnouncementsPush";
import { useClientMounted } from "../../lib/hooks/useClientMounted";
import { useI18n } from "../../lib/i18n/useI18n";

function menuBelongsToCategory(menu, category) {
  if (!category) return false;
  const cats = Array.isArray(menu?.categories) ? menu.categories : [];
  return cats.some(
    (c) =>
      String(c?.id || "") === String(category.id || "") ||
      String(c?.slug || "").toLowerCase() === String(category.slug || "").toLowerCase() ||
      String(c?.name || "").toLowerCase() === String(category.name || "").toLowerCase(),
  );
}

export default function MallCategoryExperience({ mall, category, restaurants = [] }) {
  const { t, dir } = useI18n();
  const router = useRouter();
  const isMounted = useClientMounted();
  const [searchQuery, setSearchQuery] = useState("");
  const [announcementsOpen, setAnnouncementsOpen] = useState(false);
  const [guestOrdersOpen, setGuestOrdersOpen] = useState(false);
  const [lastOrderTracking] = useState(() =>
    typeof window !== "undefined" ? getLastMallOrderTracking() : null,
  );

  const mallSlug = mall?.slug || "";
  const mallName = mall?.name || t("mall.public.defaultName");
  const mallLogo = resolveMallAsset(mall?.logo);
  const mallCover = resolveMallAsset(mall?.cover_image);
  const categoryName = category?.name || "";
  const categorySlug = category?.slug || category?.id || "";
  const categories = useMemo(
    () => (Array.isArray(mall?.categories) ? mall.categories : []),
    [mall?.categories],
  );
  const allMenus = useMemo(() => (Array.isArray(mall?.menus) ? mall.menus : []), [mall?.menus]);
  const announcements = useMemo(
    () => (Array.isArray(mall?.announcements) ? mall.announcements : []),
    [mall?.announcements],
  );

  useMallAnnouncementsPush(mallSlug, announcements);

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const cat of categories) {
      counts[cat.id] = allMenus.filter((menu) => menuBelongsToCategory(menu, cat)).length;
    }
    return counts;
  }, [categories, allMenus]);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return restaurants;
    return restaurants.filter((menu) => String(menu?.name || "").toLowerCase().includes(q));
  }, [restaurants, searchQuery]);

  const openAnnouncements = useCallback(async () => {
    await requestMallNotificationPermission();
    setAnnouncementsOpen(true);
  }, []);

  const handleRestaurantClick = useCallback(
    (menu) => {
      if (!mallSlug || !menu?.id) return;
      logMallEvent(mallSlug, "restaurant_discovery_source", {
        menu_id: menu.id,
        source: "category",
        category_slug: categorySlug,
      });
    },
    [mallSlug, categorySlug],
  );

  const overlayOpen = guestOrdersOpen || announcementsOpen;
  const useRowLayout = filteredRestaurants.length <= 4;
  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;

  if (!isMounted) {
    return (
      <MallPageShell mall={mall}>
        <div className="h-52 animate-pulse bg-slate-200" />
        <div className="mx-auto max-w-lg space-y-3 px-4 pt-5">
          <div className="h-10 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      </MallPageShell>
    );
  }

  return (
    <MallPageShell mall={mall}>
      <MallHero
        variant="mall"
        compact
        cover={mallCover}
        logo={mallLogo}
        title={mallName}
        subtitle={t("mall.public.categoryDiscover", { count: restaurants.length })}
        onAnnouncementsClick={openAnnouncements}
        announcementsCount={announcements.length}
        announcementsAriaLabel={t("mall.public.announcements")}
        topStart={
          <Link
            href={`/mall/${mallSlug}`}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md transition hover:bg-black/45"
            aria-label={t("mall.public.backToMallShort")}
          >
            <BackIcon className="h-5 w-5" />
          </Link>
        }
      />

      <div className="sticky top-0 z-30 -mt-5 space-y-0">
        <div className="mx-4 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-md shadow-slate-900/5">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-xl"
              aria-hidden
            >
              {category?.icon || "🍽️"}
            </span>
            <div className="min-w-0 flex-1 text-start">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">
                {t("mall.public.categorySection")}
              </p>
              <h1 className="truncate text-lg font-extrabold text-slate-900">{categoryName}</h1>
              <p className="text-xs text-slate-500">
                {t("mall.public.restaurantCount", { count: restaurants.length })}
              </p>
            </div>
          </div>
        </div>

        <MallCategoryNav
          mallSlug={mallSlug}
          categories={categories}
          activeCategorySlug={categorySlug}
          categoryCounts={categoryCounts}
          className="mt-3 shadow-sm"
        />
      </div>

      <main className="mx-auto max-w-lg space-y-4 px-4 pb-4 pt-4">
        <MallSearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={t("mall.public.searchInCategory")}
        />

        {filteredRestaurants.length > 0 ? (
          <div className={useRowLayout ? "space-y-3" : "grid grid-cols-2 gap-3"}>
            {filteredRestaurants.map((menu) => (
              <MallRestaurantCard
                key={menu.id}
                menu={menu}
                mallSlug={mallSlug}
                variant={useRowLayout ? "row" : "grid"}
                isPopular={Boolean(menu.is_popular)}
                onClick={() => handleRestaurantClick(menu)}
              />
            ))}
          </div>
        ) : (
          <MallEmptyState
            message={
              searchQuery.trim()
                ? t("mall.public.noRestaurants")
                : t("mall.public.categoryEmpty")
            }
            actionLabel={
              searchQuery.trim()
                ? t("mall.public.showAllRestaurants")
                : t("mall.public.backToMallShort")
            }
            onAction={() => {
              if (searchQuery.trim()) {
                setSearchQuery("");
                return;
              }
              router.push(`/mall/${mallSlug}`);
            }}
          />
        )}
      </main>

      <MallGuestOrdersSheet
        mallSlug={mallSlug}
        menus={allMenus}
        open={guestOrdersOpen}
        onClose={() => setGuestOrdersOpen(false)}
      />

      <MallAnnouncementsPanel
        open={announcementsOpen}
        onClose={() => setAnnouncementsOpen(false)}
        announcements={announcements}
      />

      {!overlayOpen ? (
        <MallBottomNav
          mallSlug={mallSlug}
          lastOrderTracking={lastOrderTracking}
          onOrdersClick={() => setGuestOrdersOpen(true)}
          onAnnouncementsClick={openAnnouncements}
          announcementsCount={announcements.length}
          activeTab="home"
        />
      ) : null}
    </MallPageShell>
  );
}
