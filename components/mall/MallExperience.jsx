"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Search, Bell, Home, Receipt, User, SlidersHorizontal } from "lucide-react";
import MallThemeStyles from "./MallThemeStyles";
import MallGuestOrdersSheet from "./MallGuestOrdersSheet";
import { getLastMallOrderTracking, logMallEvent, operatingStatusLabel } from "./mallExperienceUtils";
import { useMallDiscovery } from "./useMallDiscovery";
import { useMallAnnouncementsPush, requestMallNotificationPermission } from "./useMallAnnouncementsPush";
import { useClientMounted } from "../../lib/hooks/useClientMounted";

export default function MallExperience({ mall }) {
    const { 
        name = "المول", 
        cover_image = null, 
        logo = null, 
        categories = [], 
        menus = [], 
    } = mall || {};
    const announcements = useMemo(
        () => (Array.isArray(mall?.announcements) ? mall.announcements : []),
        [mall],
    );
    const promotions = useMemo(
        () => (Array.isArray(mall?.promotions) ? mall.promotions : []),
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
        return (menus || []).find((m) => String(m.id) === String(featuredPromotion.menu_id)) || featuredPromotion.menu || null;
    }, [featuredPromotion, menus, mall]);

    const sponsoredMenuIds = useMemo(() => {
        return new Set(
            promotions
                .filter((p) => p.type === "sponsored" && String(p?.status || "active") === "active")
                .map((p) => String(p.menu_id))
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

    const getInitials = (str) => str ? str.substring(0, 2).toUpperCase() : "NA";

    if (!isMounted) {
        return (
            <div className="min-h-screen bg-[#F9FAFB] pb-24 animate-pulse" dir="rtl">
                <div className="h-16 w-full bg-white"></div>
                <div className="max-w-md mx-auto px-4 mt-4 space-y-6">
                    <div className="h-40 bg-gray-200 rounded-2xl"></div>
                    <div className="h-12 bg-gray-200 rounded-xl"></div>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="h-24 bg-gray-200 rounded-2xl"></div>
                        <div className="h-24 bg-gray-200 rounded-2xl"></div>
                        <div className="h-24 bg-gray-200 rounded-2xl"></div>
                    </div>
                </div>
            </div>
        );
    }

    const themeColor = mall?.settings?.theme_color || mall?.settings?.themeColor;

    return (
        <div className="min-h-screen bg-[#F9FAFB] pb-24 font-sans text-slate-900 mall-theme" dir="rtl">
            <MallThemeStyles color={themeColor} />
            {/* Top Header */}
            <header className="bg-white px-4 py-3 sticky top-0 z-40 flex items-center justify-between">
                <div className="flex-1"></div>
                <div className="flex flex-col items-center justify-center flex-1">
                    {logo ? (
                        <img src={logo} alt={name} className="h-10 w-10 object-contain" />
                    ) : (
                        <div className="h-10 w-10 rounded bg-brand/10 text-brand flex items-center justify-center font-bold text-sm">
                            {getInitials(name)}
                        </div>
                    )}
                    <h1 className="text-[13px] font-bold mt-1 text-slate-800">{name}</h1>
                </div>
                <div className="flex-1 flex justify-end">
                    <button
                        type="button"
                        onClick={async () => {
                            await requestMallNotificationPermission();
                            setAnnouncementsOpen(true);
                        }}
                        className="relative p-2 text-slate-600 hover:bg-slate-50 rounded-full transition-colors"
                        aria-label="الإعلانات"
                    >
                        <Bell className="w-5 h-5" />
                        {announcements.length > 0 ? (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                        ) : null}
                    </button>
                </div>
            </header>

            <main className="max-w-md mx-auto px-4 mt-4 space-y-6">
                {featuredMenu ? (
                    <section>
                        <Link
                            href={`/${featuredMenu.slug}?mall=${mall.slug}`}
                            onClick={() => handleRestaurantClick(featuredMenu, "featured_banner")}
                            className="block relative rounded-2xl overflow-hidden bg-slate-900 shadow-sm"
                        >
                            <div className="relative aspect-[2.2/1]">
                                {(featuredMenu.cover_image || featuredMenu.cover || cover_image) ? (
                                    <img
                                        src={featuredMenu.cover_image || featuredMenu.cover || cover_image}
                                        alt=""
                                        className="absolute inset-0 w-full h-full object-cover opacity-60"
                                    />
                                ) : null}
                                <div className="absolute inset-0 bg-gradient-to-l from-black/85 via-black/45 to-transparent"></div>
                                <div className="absolute inset-0 p-5 flex flex-col justify-center items-start text-white">
                                    <span className="text-[10px] font-bold uppercase tracking-wide bg-white/15 px-2 py-1 rounded-full mb-2">
                                        {featuredPromotion?.type === "week" ? "مطعم الأسبوع" : "مطعم مميز"}
                                    </span>
                                    <h2 className="text-lg font-bold max-w-[220px] leading-snug">{featuredPromotion?.title || featuredMenu.name}</h2>
                                    <p className="mt-1 text-xs text-white/80 line-clamp-2">
                                        {featuredPromotion?.description || "اكتشف قائمة المطعم المميز داخل المول"}
                                    </p>
                                    <span className="mt-3 inline-flex bg-brand text-white text-xs font-bold px-5 py-2 rounded-lg">
                                        اطلب الآن
                                    </span>
                                </div>
                            </div>
                        </Link>
                    </section>
                ) : (
                    <section>
                        <div className="relative rounded-2xl overflow-hidden bg-slate-900 shadow-sm aspect-[2.2/1]">
                            {cover_image ? (
                                <img src={cover_image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-50" />
                            ) : null}
                            <div className="absolute inset-0 bg-gradient-to-l from-black/80 via-black/40 to-transparent"></div>
                            <div className="absolute inset-0 p-5 flex flex-col justify-center items-start text-white">
                                <h2 className="text-lg font-bold max-w-[200px] leading-snug">جميع مطاعم المول بمكان واحد</h2>
                                <span className="mt-3 inline-flex bg-brand text-white text-xs font-bold px-5 py-2 rounded-lg">
                                    تصفح المطاعم
                                </span>
                            </div>
                        </div>
                    </section>
                )}

                {/* Search Bar */}
                <section>
                    <div className="relative">
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                            type="search"
                            className="block w-full pr-9 pl-10 py-3.5 bg-white border-none rounded-xl text-sm placeholder-slate-400 focus:ring-2 focus:ring-[#00A082] shadow-sm transition-shadow"
                            placeholder="ابحث عن مطعم أو طبق..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                            <button className="p-1 text-slate-400 hover:text-slate-600">
                                <SlidersHorizontal className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </section>

                {/* Restaurants Section */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-extrabold text-slate-900">المطاعم</h2>
                        {geoSortActive ? (
                            <span className="text-[10px] font-semibold text-emerald-600">مرتبة حسب القرب</span>
                        ) : null}
                    </div>

                    {/* Categories */}
                    {categories && categories.length > 0 && (
                        <div className="flex space-x-2 space-x-reverse overflow-x-auto pb-3 hide-scrollbar -mx-4 px-4">
                            <button 
                                onClick={() => setSelectedCategory("all")}
                                className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${selectedCategory === "all" ? "bg-brand/10 text-brand" : "bg-transparent text-slate-500 hover:bg-slate-100"}`}
                            >
                                الكل
                            </button>
                            {categories.map(cat => (
                                cat.slug ? (
                                    <Link
                                        key={cat.id}
                                        href={`/mall/${mall.slug}/category/${cat.slug}`}
                                        className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-colors bg-transparent text-slate-500 hover:bg-slate-100`}
                                    >
                                        {cat.name}
                                    </Link>
                                ) : (
                                    <button 
                                        key={cat.id} 
                                        onClick={() => setSelectedCategory(cat.id)}
                                        className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${selectedCategory === cat.id ? 'bg-brand/10 text-brand' : 'bg-transparent text-slate-500 hover:bg-slate-100'}`}
                                    >
                                        {cat.name}
                                    </button>
                                )
                            ))}
                        </div>
                    )}

                    {/* Grid */}
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                        {filteredMenus.map(menu => {
                            const status = operatingStatusLabel(menu);
                            const isSponsored = sponsoredMenuIds.has(String(menu.id));
                            return (
                                <Link 
                                    href={`/${menu.slug}?mall=${mall.slug}`}
                                    key={menu.id}
                                    onClick={() => handleRestaurantClick(menu, selectedCategory !== "all" ? "categories" : "grid")}
                                    className="group flex flex-col items-center"
                                >
                                    <div className="relative bg-white w-full aspect-square rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center p-3 transition-transform group-hover:scale-105">
                                        {menu.logo ? (
                                            <img src={menu.logo} alt={menu.name} className="w-full h-full object-contain" />
                                        ) : (
                                            <div className="w-full h-full bg-slate-50 rounded-xl flex items-center justify-center font-bold text-slate-400 text-xs">
                                                {getInitials(menu.name)}
                                            </div>
                                        )}
                                        {isSponsored ? (
                                            <span className="absolute top-1.5 left-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                                ممول
                                            </span>
                                        ) : null}
                                    </div>
                                    <span className="mt-2 text-xs font-semibold text-slate-700 text-center line-clamp-1">{menu.name}</span>
                                    {status ? (
                                        <span className={`mt-0.5 text-[10px] font-semibold ${
                                            status.tone === "open" ? "text-emerald-600" : status.tone === "soon" ? "text-amber-600" : "text-slate-400"
                                        }`}>
                                            {status.text}
                                        </span>
                                    ) : null}
                                </Link>
                            );
                        })}
                    </div>

                    {filteredMenus.length === 0 && (
                        <div className="text-center py-10 bg-white rounded-2xl border border-slate-100 shadow-sm">
                            <span className="text-2xl mb-2 block">🔍</span>
                            <p className="text-sm font-semibold text-slate-500">لا توجد مطاعم مطابقة لبحثك</p>
                        </div>
                    )}

                    {(searchQuery || selectedCategory !== "all") && filteredMenus.length > 0 ? (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery("");
                                setSelectedCategory("all");
                            }}
                            className="w-full mt-6 bg-white border border-slate-200 text-slate-700 font-bold text-sm py-3.5 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
                        >
                            عرض جميع المطاعم
                        </button>
                    ) : null}
                </section>
            </main>

            <MallGuestOrdersSheet
                mallSlug={mall?.slug}
                open={guestOrdersOpen}
                onClose={() => setGuestOrdersOpen(false)}
            />

            {announcementsOpen ? (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
                    <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl" dir="rtl">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-base font-bold text-slate-900">إعلانات المول</h3>
                            <button
                                type="button"
                                onClick={() => setAnnouncementsOpen(false)}
                                className="text-sm font-semibold text-slate-500 hover:text-slate-800"
                            >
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

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-2 pb-safe z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
                <div className="max-w-md mx-auto flex justify-between items-center">
                    <Link href={`/mall/${mall.slug}`} className="flex flex-col items-center p-2 text-[#00A082]">
                        <Home className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-bold">الرئيسية</span>
                    </Link>
                    {lastOrderTracking ? (
                        <Link href={`/mall/order/${encodeURIComponent(lastOrderTracking)}`} className="flex flex-col items-center p-2 text-slate-500 hover:text-slate-700 transition-colors">
                            <Receipt className="w-6 h-6 mb-1" />
                            <span className="text-[10px] font-bold">طلباتي</span>
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setGuestOrdersOpen(true)}
                            className="flex flex-col items-center p-2 text-slate-500 hover:text-slate-700 transition-colors"
                        >
                            <Receipt className="w-6 h-6 mb-1" />
                            <span className="text-[10px] font-bold">طلباتي</span>
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setAnnouncementsOpen(true)}
                        className="flex flex-col items-center p-2 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        <User className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-bold">الإعلانات</span>
                    </button>
                </div>
            </nav>

            <style jsx global>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                .pb-safe {
                    padding-bottom: env(safe-area-inset-bottom, 16px);
                }
            `}</style>
        </div>
    );
}
