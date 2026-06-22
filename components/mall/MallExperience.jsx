"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Search, Bell, Home, Receipt, User, X, Flame, TrendingUp } from "lucide-react";
import MallThemeStyles from "./MallThemeStyles";
import MallGuestOrdersSheet from "./MallGuestOrdersSheet";
import MallRestaurantCard from "./MallRestaurantCard";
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

export default function MallExperience({ mall }) {
    const {
        name = "المول",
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
    const openRestaurants = useMemo(
        () => (Array.isArray(mall?.open_restaurants) ? mall.open_restaurants : menus.filter((m) => m.is_currently_open)),
        [mall, menus],
    );
    const popularRestaurants = useMemo(
        () => (Array.isArray(mall?.popular_restaurants) ? mall.popular_restaurants : []),
        [mall],
    );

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

    const mallLogo = resolveMallAsset(logo);
    const mallCover = resolveMallAsset(cover_image);
    const themeColor = mall?.settings?.theme_color || mall?.settings?.themeColor || "#00A082";
    const featuredBrand = featuredMenu ? getMenuBrandAssets(featuredMenu) : null;

    if (!isMounted) {
        return (
            <div className="min-h-screen bg-slate-50 pb-24 animate-pulse" dir="rtl">
                <div className="h-48 bg-slate-200" />
                <div className="mx-auto max-w-lg px-4 -mt-8 space-y-4">
                    <div className="h-16 rounded-2xl bg-white shadow" />
                    <div className="h-12 rounded-xl bg-white" />
                    <div className="grid grid-cols-2 gap-3">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-36 rounded-2xl bg-white" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pb-28 font-sans text-slate-900 mall-theme" dir="rtl">
            <MallThemeStyles color={themeColor} />

            {/* Hero header */}
            <div className="relative">
                <div className="relative h-44 overflow-hidden bg-slate-900 sm:h-52">
                    {mallCover ? (
                        <img src={mallCover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
                    ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-black" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
                </div>

                <div className="mx-auto max-w-lg px-4">
                    <div className="-mt-10 relative flex items-end justify-between gap-3">
                        <div className="flex items-end gap-3 min-w-0">
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                                {mallLogo ? (
                                    <img src={mallLogo} alt={name} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-brand/10 text-sm font-bold text-brand">
                                        {name.substring(0, 2)}
                                    </div>
                                )}
                            </div>
                            <div className="min-w-0 pb-1">
                                <h1 className="truncate text-lg font-extrabold text-white drop-shadow-sm">{name}</h1>
                                {mall?.description ? (
                                    <p className="mt-0.5 line-clamp-1 text-xs text-white/80">{mall.description}</p>
                                ) : (
                                    <p className="mt-0.5 text-xs text-white/70">{menus.length} مطعم · اطلب من جوالك</p>
                                )}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={async () => {
                                await requestMallNotificationPermission();
                                setAnnouncementsOpen(true);
                            }}
                            className="relative mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25"
                            aria-label="الإعلانات"
                        >
                            <Bell className="h-5 w-5" />
                            {announcements.length > 0 ? (
                                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-slate-900/30" />
                            ) : null}
                        </button>
                    </div>
                </div>
            </div>

            <main className="mx-auto max-w-lg space-y-6 px-4 pt-5">
                {/* Featured banner */}
                {featuredMenu ? (
                    <section>
                        <Link
                            href={`/${featuredMenu.slug}?mall=${mall.slug}`}
                            onClick={() => handleRestaurantClick(featuredMenu, "featured_banner")}
                            className="group relative block overflow-hidden rounded-2xl bg-slate-900 shadow-md"
                        >
                            <div className="relative aspect-[2.4/1]">
                                {(featuredBrand?.cover || mallCover) ? (
                                    <img
                                        src={featuredBrand?.cover || mallCover}
                                        alt=""
                                        className="absolute inset-0 h-full w-full object-cover opacity-55 transition group-hover:scale-105"
                                    />
                                ) : null}
                                <div className="absolute inset-0 bg-gradient-to-l from-black/85 via-black/50 to-black/20" />
                                <div className="absolute inset-0 flex flex-col justify-center p-5 text-white">
                                    <span className="mb-2 inline-flex w-fit items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold backdrop-blur-sm">
                                        <Flame className="h-3 w-3 text-amber-300" />
                                        {featuredPromotion?.type === "week" ? "مطعم الأسبوع" : "مطعم مميز"}
                                    </span>
                                    <h2 className="text-xl font-extrabold leading-tight">
                                        {featuredPromotion?.title || featuredMenu.name}
                                    </h2>
                                    <p className="mt-1 max-w-[240px] text-xs text-white/85 line-clamp-2">
                                        {featuredPromotion?.description || "اكتشف قائمة المطعم المميز داخل المول"}
                                    </p>
                                    <span className="mt-3 inline-flex w-fit rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-900 shadow">
                                        اطلب الآن
                                    </span>
                                </div>
                            </div>
                        </Link>
                    </section>
                ) : null}

                {/* Search */}
                <section>
                    <div className="relative">
                        <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            className="block w-full rounded-2xl border border-slate-200/80 bg-white py-3.5 pr-10 pl-4 text-sm shadow-sm placeholder:text-slate-400 focus:border-brand/40 focus:outline-none focus:ring-2 focus:ring-brand/15"
                            placeholder="ابحث عن مطعم أو طبق..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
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
                </section>

                {/* Open now */}
                {!searchQuery && selectedCategory === "all" && openRestaurants.length > 0 ? (
                    <section>
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-base font-extrabold text-slate-900">مفتوح الآن</h2>
                            <span className="text-[11px] font-semibold text-emerald-600">{openRestaurants.length} مطعم</span>
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-1 hide-scrollbar -mx-4 px-4">
                            {openRestaurants.slice(0, 8).map((menu) => (
                                <div key={menu.id} className="w-[72vw] max-w-[280px] shrink-0 sm:w-64">
                                    <MallRestaurantCard
                                        menu={menu}
                                        mallSlug={mall.slug}
                                        variant="row"
                                        isSponsored={sponsoredMenuIds.has(String(menu.id))}
                                        onClick={() => handleRestaurantClick(menu, "open_now")}
                                    />
                                </div>
                            ))}
                        </div>
                    </section>
                ) : null}

                {/* Trending dishes */}
                {!searchQuery && trendingProducts.length > 0 ? (
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-brand" />
                            <h2 className="text-base font-extrabold text-slate-900">أطباق رائجة</h2>
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-1 hide-scrollbar -mx-4 px-4">
                            {trendingProducts.slice(0, 10).map((item) => {
                                const menuSlug = item?.category?.menu?.slug;
                                const href = menuSlug ? `/${menuSlug}?mall=${mall.slug}` : null;
                                const content = (
                                    <div className="w-36 shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                                        <div className="aspect-square bg-slate-100">
                                            {item.image ? (
                                                <img src={resolveMallAsset(item.image)} alt="" className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-2xl">🍽</div>
                                            )}
                                        </div>
                                        <div className="p-2.5">
                                            <p className="line-clamp-2 text-[11px] font-bold text-slate-900">{item.name}</p>
                                            <p className="mt-1 text-[10px] font-semibold text-brand">
                                                {formatMenuCurrency(item.price, "IQD", "ar")}
                                            </p>
                                        </div>
                                    </div>
                                );
                                return href ? (
                                    <Link key={item.id} href={href}>{content}</Link>
                                ) : (
                                    <div key={item.id}>{content}</div>
                                );
                            })}
                        </div>
                    </section>
                ) : null}

                {/* Categories */}
                {categories.length > 0 ? (
                    <section>
                        <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar -mx-4 px-4">
                            <button
                                type="button"
                                onClick={() => setSelectedCategory("all")}
                                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                                    selectedCategory === "all"
                                        ? "bg-brand text-white shadow-sm"
                                        : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                                }`}
                            >
                                الكل
                            </button>
                            {categories.map((cat) => (
                                cat.slug ? (
                                    <Link
                                        key={cat.id}
                                        href={`/mall/${mall.slug}/category/${cat.slug}`}
                                        className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50"
                                    >
                                        {cat.icon ? `${cat.icon} ` : ""}{cat.name}
                                    </Link>
                                ) : (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => setSelectedCategory(cat.id)}
                                        className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                                            selectedCategory === cat.id
                                                ? "bg-brand text-white shadow-sm"
                                                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                                        }`}
                                    >
                                        {cat.icon ? `${cat.icon} ` : ""}{cat.name}
                                    </button>
                                )
                            ))}
                        </div>
                    </section>
                ) : null}

                {/* All restaurants */}
                <section>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-extrabold text-slate-900">
                            {searchQuery ? "نتائج البحث" : "كل المطاعم"}
                        </h2>
                        {geoSortActive ? (
                            <span className="text-[10px] font-semibold text-emerald-600">مرتبة حسب القرب</span>
                        ) : (
                            <span className="text-[11px] text-slate-500">{filteredMenus.length} مطعم</span>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        {filteredMenus.map((menu) => (
                            <MallRestaurantCard
                                key={menu.id}
                                menu={menu}
                                mallSlug={mall.slug}
                                isSponsored={sponsoredMenuIds.has(String(menu.id))}
                                isFeatured={featuredMenu && String(featuredMenu.id) === String(menu.id)}
                                onClick={() => handleRestaurantClick(menu, selectedCategory !== "all" ? "categories" : "grid")}
                            />
                        ))}
                    </div>

                    {filteredMenus.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center">
                            <span className="mb-2 block text-3xl">🔍</span>
                            <p className="text-sm font-bold text-slate-600">لا توجد مطاعم مطابقة لبحثك</p>
                            <button
                                type="button"
                                onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }}
                                className="mt-4 text-sm font-bold text-brand"
                            >
                                عرض جميع المطاعم
                            </button>
                        </div>
                    ) : null}
                </section>

                {/* Popular fallback when API provides list */}
                {!searchQuery && popularRestaurants.length > 0 && selectedCategory === "all" ? (
                    <section className="pb-2">
                        <h2 className="mb-3 text-base font-extrabold text-slate-900">الأكثر شعبية</h2>
                        <div className="space-y-2">
                            {popularRestaurants.slice(0, 4).map((menu) => (
                                <MallRestaurantCard
                                    key={`pop-${menu.id}`}
                                    menu={menu}
                                    mallSlug={mall.slug}
                                    variant="row"
                                    onClick={() => handleRestaurantClick(menu, "popular")}
                                />
                            ))}
                        </div>
                    </section>
                ) : null}
            </main>

            <MallGuestOrdersSheet
                mallSlug={mall?.slug}
                open={guestOrdersOpen}
                onClose={() => setGuestOrdersOpen(false)}
            />

            {announcementsOpen ? (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 backdrop-blur-sm sm:items-center">
                    <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl" dir="rtl">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-base font-extrabold text-slate-900">إعلانات المول</h3>
                            <button
                                type="button"
                                onClick={() => setAnnouncementsOpen(false)}
                                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        {announcements.length === 0 ? (
                            <p className="text-sm text-slate-500">لا توجد إعلانات حالياً.</p>
                        ) : (
                            <div className="max-h-[60vh] space-y-3 overflow-y-auto">
                                {announcements.map((ann) => (
                                    <div key={ann.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                                        <h4 className="text-sm font-bold text-slate-900">{ann.title}</h4>
                                        {(ann.content || ann.body) ? (
                                            <p className="mt-1 text-xs leading-relaxed text-slate-600">{ann.content || ann.body}</p>
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ) : null}

            <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200/80 bg-white/95 px-6 py-2 pb-safe backdrop-blur-lg">
                <div className="mx-auto flex max-w-lg items-center justify-between">
                    <Link href={`/mall/${mall.slug}`} className="flex flex-col items-center p-2 text-brand">
                        <Home className="mb-0.5 h-6 w-6" />
                        <span className="text-[10px] font-bold">الرئيسية</span>
                    </Link>
                    {lastOrderTracking ? (
                        <Link
                            href={`/mall/order/${encodeURIComponent(lastOrderTracking)}`}
                            className="flex flex-col items-center p-2 text-slate-500 transition hover:text-slate-800"
                        >
                            <Receipt className="mb-0.5 h-6 w-6" />
                            <span className="text-[10px] font-bold">طلباتي</span>
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setGuestOrdersOpen(true)}
                            className="flex flex-col items-center p-2 text-slate-500 transition hover:text-slate-800"
                        >
                            <Receipt className="mb-0.5 h-6 w-6" />
                            <span className="text-[10px] font-bold">طلباتي</span>
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setAnnouncementsOpen(true)}
                        className="flex flex-col items-center p-2 text-slate-400 transition hover:text-slate-600"
                    >
                        <User className="mb-0.5 h-6 w-6" />
                        <span className="text-[10px] font-bold">الإعلانات</span>
                    </button>
                </div>
            </nav>

            <style jsx global>{`
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                .pb-safe { padding-bottom: env(safe-area-inset-bottom, 16px); }
            `}</style>
        </div>
    );
}
