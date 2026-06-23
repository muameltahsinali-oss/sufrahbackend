"use client";

import React, { useState, useMemo, useCallback } from "react";
import MallGuestOrdersSheet from "./MallGuestOrdersSheet";
import MallRestaurantCard from "./MallRestaurantCard";
import MallBottomNav from "./MallBottomNav";
import MallAnnouncementsPanel from "./MallAnnouncementsPanel";
import MallPageShell from "./shell/MallPageShell";
import MallHero from "./shell/MallHero";
import MallSearchInput from "./shell/MallSearchInput";
import MallFilterBar from "./shell/MallFilterBar";
import MallFeaturedBanner from "./shell/MallFeaturedBanner";
import MallTrendingRail from "./shell/MallTrendingRail";
import MallSectionHeader from "./shell/MallSectionHeader";
import MallEmptyState from "./shell/MallEmptyState";
import MallPageSkeleton from "./shell/MallPageSkeleton";
import {
    getLastMallOrderTracking,
    logMallEvent,
    resolveMallAsset,
    getMenuBrandAssets,
} from "./mallExperienceUtils";
import { useMallDiscovery } from "./useMallDiscovery";
import { useMallAnnouncementsPush, requestMallNotificationPermission } from "./useMallAnnouncementsPush";
import { useClientMounted } from "../../lib/hooks/useClientMounted";
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { useI18n } from "../../lib/i18n/useI18n";

export default function MallExperience({ mall }) {
    const { t } = useI18n();
    const {
        name = t("mall.public.defaultName"),
        cover_image = null,
        logo = null,
        categories = [],
    } = mall || {};
    const menus = useMemo(() => (Array.isArray(mall?.menus) ? mall.menus : []), [mall?.menus]);
    const announcements = useMemo(
        () => (Array.isArray(mall?.announcements) ? mall.announcements : []),
        [mall],
    );
    const promotions = useMemo(
        () => (Array.isArray(mall?.promotions) ? mall.promotions : []),
        [mall],
    );
    const trendingProducts = useMemo(
        () => (Array.isArray(mall?.trending_products) ? mall.trending_products : []),
        [mall],
    );
    const popularIds = useMemo(() => {
        const list = Array.isArray(mall?.popular_restaurants) ? mall.popular_restaurants : [];
        return new Set(list.map((m) => String(m.id)));
    }, [mall?.popular_restaurants]);

    const isMounted = useClientMounted();
    const [announcementsOpen, setAnnouncementsOpen] = useState(false);
    const [guestOrdersOpen, setGuestOrdersOpen] = useState(false);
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

    useMallAnnouncementsPush(mall?.slug, announcements);

    const featuredPromotion = useMemo(() => {
        const active = promotions.filter((p) => String(p?.status || "active") === "active");
        return active.find((p) => p.type === "featured" || p.type === "week") || mall?.featured_promotion || null;
    }, [promotions, mall?.featured_promotion]);

    const featuredMenu = useMemo(() => {
        if (mall?.featured_restaurant) return mall.featured_restaurant;
        if (!featuredPromotion?.menu_id) return null;
        return menus.find((m) => String(m.id) === String(featuredPromotion.menu_id)) || featuredPromotion.menu || null;
    }, [featuredPromotion, menus, mall?.featured_restaurant]);

    const sponsoredMenuIds = useMemo(() => {
        return new Set(
            promotions
                .filter((p) => p.type === "sponsored" && String(p?.status || "active") === "active")
                .map((p) => String(p.menu_id)),
        );
    }, [promotions]);

    const handleRestaurantClick = useCallback((menu, source) => {
        if (!mall?.slug || !menu?.id) return;
        const eventType = sponsoredMenuIds.has(String(menu.id))
            ? "sponsored_restaurant_click"
            : featuredMenu && String(featuredMenu.id) === String(menu.id)
              ? "featured_restaurant_click"
              : "restaurant_discovery_source";
        logMallEvent(mall.slug, eventType, { menu_id: menu.id, source });
    }, [mall, sponsoredMenuIds, featuredMenu]);

    const openAnnouncements = useCallback(async () => {
        await requestMallNotificationPermission();
        setAnnouncementsOpen(true);
    }, []);

    const mallLogo = resolveMallAsset(logo);
    const mallCover = resolveMallAsset(cover_image);
    const featuredBrand = featuredMenu ? getMenuBrandAssets(featuredMenu) : null;
    const showFeatured = Boolean(featuredMenu && featuredPromotion);
    const showTrending = !searchQuery && trendingProducts.length > 0;
    const overlayOpen = guestOrdersOpen || announcementsOpen;

    const heroSubtitle = mall?.description
        || `${t("mall.public.restaurantCount", { count: menus.length })} · ${t("mall.public.orderFromPhone")}`;

    if (!isMounted) {
        return <MallPageSkeleton variant="grid" />;
    }

    return (
        <MallPageShell mall={mall}>
            <MallHero
                variant="mall"
                cover={mallCover}
                logo={mallLogo}
                title={name}
                subtitle={heroSubtitle}
                onAnnouncementsClick={openAnnouncements}
                announcementsCount={announcements.length}
                announcementsAriaLabel={t("mall.public.announcements")}
            />

            <main className="mx-auto max-w-lg space-y-5 px-4 pt-5">
                {showFeatured ? (
                    <section>
                        <MallFeaturedBanner
                            href={`/${featuredMenu.slug}?mall=${mall.slug}`}
                            coverImage={featuredBrand?.cover || mallCover}
                            badgeLabel={
                                featuredPromotion?.type === "week"
                                    ? t("mall.public.restaurantOfWeek")
                                    : t("mall.public.featuredRestaurant")
                            }
                            title={featuredPromotion?.title || featuredMenu.name}
                            description={featuredPromotion?.description || t("mall.public.featuredDescription")}
                            ctaLabel={t("menu.nav.orderNow")}
                            onClick={() => handleRestaurantClick(featuredMenu, "featured_banner")}
                        />
                    </section>
                ) : null}

                <section>
                    <MallSearchInput
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder={t("mall.public.searchPlaceholder")}
                    />
                </section>

                <section>
                    <MallFilterBar
                        categories={categories}
                        mallSlug={mall.slug}
                        selectedCategory={selectedCategory}
                        onSelectCategory={setSelectedCategory}
                        openNowOnly={openNowOnly}
                        onToggleOpenNow={() => setOpenNowOnly((v) => !v)}
                        allLabel={t("mall.public.allCategories")}
                        openNowLabel={t("mall.public.openNow")}
                        linkCategories
                    />
                </section>

                {showTrending ? (
                    <MallTrendingRail
                        title={t("mall.public.trendingDishes")}
                        items={trendingProducts}
                        mallSlug={mall.slug}
                        formatPrice={(price) => formatMenuCurrency(price, "IQD", "ar")}
                    />
                ) : null}

                <section>
                    <MallSectionHeader
                        title={searchQuery ? t("mall.public.searchResults") : t("mall.public.allRestaurants")}
                        meta={
                            geoSortActive
                                ? t("mall.public.sortedByDistance")
                                : t("mall.public.restaurantCount", { count: filteredMenus.length })
                        }
                    />

                    <div className="grid grid-cols-2 gap-3">
                        {filteredMenus.map((menu) => (
                            <MallRestaurantCard
                                key={menu.id}
                                menu={menu}
                                mallSlug={mall.slug}
                                isSponsored={sponsoredMenuIds.has(String(menu.id))}
                                isFeatured={featuredMenu && String(featuredMenu.id) === String(menu.id)}
                                isPopular={popularIds.has(String(menu.id))}
                                onClick={() => handleRestaurantClick(menu, selectedCategory !== "all" ? "categories" : "grid")}
                            />
                        ))}
                    </div>

                    {filteredMenus.length === 0 ? (
                        <MallEmptyState
                            message={t("mall.public.noRestaurants")}
                            actionLabel={t("mall.public.showAllRestaurants")}
                            onAction={() => {
                                setSearchQuery("");
                                setSelectedCategory("all");
                                setOpenNowOnly(false);
                            }}
                        />
                    ) : null}
                </section>
            </main>

            <MallGuestOrdersSheet
                mallSlug={mall?.slug}
                menus={menus}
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
                    mallSlug={mall.slug}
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
