"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, Bell, Home, Receipt, User, SlidersHorizontal } from "lucide-react";
import { menuApi } from "../../features/menu/menu.api";
import MallThemeStyles from "./MallThemeStyles";

export default function MallExperience({ mall }) {
    const { 
        name = "المول", 
        cover_image = null, 
        logo = null, 
        categories = [], 
        menus = [], 
    } = mall || {};
    
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Filtered menus
    const filteredMenus = useMemo(() => {
        let result = menus || [];
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(menu => menu.name.toLowerCase().includes(q));
        }
        if (selectedCategory !== "all") {
            result = result.filter(menu => {
                const menuCats = menu.categories || [];
                return menuCats.some(c => c.id === selectedCategory || c.name === selectedCategory);
            });
        }
        return result;
    }, [menus, searchQuery, selectedCategory]);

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
                    <button className="relative p-2 text-slate-600 hover:bg-slate-50 rounded-full transition-colors">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                    </button>
                </div>
            </header>

            <main className="max-w-md mx-auto px-4 mt-4 space-y-6">
                
                {/* Hero Banner */}
                <section>
                    <div className="relative rounded-2xl overflow-hidden bg-slate-900 shadow-sm aspect-[2.2/1]">
                        {cover_image && (
                            <img src={cover_image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-50" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-l from-black/80 via-black/40 to-transparent"></div>
                        <div className="absolute inset-0 p-5 flex flex-col justify-center items-start text-white">
                            <h2 className="text-lg font-bold max-w-[200px] leading-snug">جميع مطاعم المول بمكان واحد</h2>
                            <button className="mt-3 bg-[#00A082] hover:bg-[#008c72] text-white text-xs font-bold px-5 py-2 rounded-lg transition-colors">
                                اطلب الان
                            </button>
                        </div>
                    </div>
                </section>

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
                    </div>

                    {/* Categories */}
                    {categories && categories.length > 0 && (
                        <div className="flex space-x-2 space-x-reverse overflow-x-auto pb-3 hide-scrollbar -mx-4 px-4">
                            <button 
                                onClick={() => setSelectedCategory("all")}
                                className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${selectedCategory === "all" ? 'bg-[#00A082]/10 text-[#00A082]' : 'bg-transparent text-slate-500 hover:bg-slate-100'}`}
                            >
                                الكل
                            </button>
                            {categories.map(cat => (
                                <button 
                                    key={cat.id} 
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${selectedCategory === cat.id ? 'bg-[#00A082]/10 text-[#00A082]' : 'bg-transparent text-slate-500 hover:bg-slate-100'}`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Grid */}
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                        {filteredMenus.map(menu => (
                            <Link 
                                href={`/${menu.slug}?mall=${mall.slug}`}
                                key={menu.id} 
                                className="group flex flex-col items-center"
                            >
                                <div className="bg-white w-full aspect-square rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center p-3 transition-transform group-hover:scale-105">
                                    {menu.logo ? (
                                        <img src={menu.logo} alt={menu.name} className="w-full h-full object-contain" />
                                    ) : (
                                        <div className="w-full h-full bg-slate-50 rounded-xl flex items-center justify-center font-bold text-slate-400 text-xs">
                                            {getInitials(menu.name)}
                                        </div>
                                    )}
                                </div>
                                <span className="mt-2 text-xs font-semibold text-slate-700 text-center line-clamp-1">{menu.name}</span>
                            </Link>
                        ))}
                    </div>

                    {filteredMenus.length === 0 && (
                        <div className="text-center py-10 bg-white rounded-2xl border border-slate-100 shadow-sm">
                            <span className="text-2xl mb-2 block">🔍</span>
                            <p className="text-sm font-semibold text-slate-500">لا توجد مطاعم مطابقة لبحثك</p>
                        </div>
                    )}

                    {filteredMenus.length > 0 && (
                        <button className="w-full mt-6 bg-white border border-slate-200 text-slate-700 font-bold text-sm py-3.5 rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
                            عرض جميع المطاعم
                        </button>
                    )}
                </section>
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-2 pb-safe z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
                <div className="max-w-md mx-auto flex justify-between items-center">
                    <Link href={`/mall/${mall.slug}`} className="flex flex-col items-center p-2 text-[#00A082]">
                        <Home className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-bold">الرئيسية</span>
                    </Link>
                    <button className="flex flex-col items-center p-2 text-slate-400 hover:text-slate-600 transition-colors">
                        <Receipt className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-bold">طلباتي</span>
                    </button>
                    <button className="flex flex-col items-center p-2 text-slate-400 hover:text-slate-600 transition-colors">
                        <User className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-bold">حسابي</span>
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
