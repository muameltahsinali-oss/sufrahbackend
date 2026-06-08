"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, X, ChevronRight, Info, Clock, Sparkles, Star, ShieldCheck, MapPin, Phone, Instagram, Globe } from "lucide-react";
import { menuApi } from "../../features/menu/menu.api";

export default function MallExperience({ mall }) {
    const { 
        name = "Mall", 
        cover_image = null, 
        logo = null, 
        description = "", 
        categories = [], 
        announcements = [], 
        menus = [], 
        featured_restaurant = null, 
        open_restaurants = [], 
        popular_restaurants = [], 
        sponsored_restaurants = [], 
        trending_products = [] 
    } = mall || {};
    
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Filtered menus based on search query or category
    const filteredMenus = useMemo(() => {
        let result = menus || [];
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(menu => menu.name.toLowerCase().includes(q));
        }
        if (selectedCategory) {
            // Filter menus that have products in the selected category
            // In a simplified layout, we can also filter menus by the category slug or name if they match.
            // Let's assume standard filtering by name or category matching
            result = result.filter(menu => {
                const menuCats = menu.categories || [];
                return menuCats.some(c => c.id === selectedCategory || c.name === selectedCategory);
            });
        }
        return result;
    }, [menus, searchQuery, selectedCategory]);

    // Handle ESC key to close modal
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && selectedProduct) {
                setSelectedProduct(null);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedProduct]);

    // Track click events
    const trackClick = async (type, menuId) => {
        try {
            await menuApi.postMallEvent(mall.slug, {
                event_type: type,
                payload: { menu_id: menuId }
            });
        } catch (err) {
            console.error("Failed to track click event:", err);
        }
    };

    const getInitials = (str) => str ? str.substring(0, 2).toUpperCase() : "NA";
    
    const generateGradient = (id) => {
        const colors = [
            'from-indigo-500 via-purple-500 to-pink-500', 
            'from-rose-500 to-orange-500', 
            'from-emerald-400 to-teal-600', 
            'from-blue-500 to-cyan-500',
            'from-violet-600 to-fuchsia-600'
        ];
        return colors[(id || 0) % colors.length];
    };

    const getStatusBadgeStyle = (status) => {
        switch (status) {
            case "open_now":
                return "bg-emerald-500 text-white";
            case "closing_soon":
                return "bg-amber-500 text-white animate-pulse";
            case "closed":
                return "bg-rose-500 text-white";
            default:
                return "bg-gray-500 text-white";
        }
    };

    if (!isMounted) {
        return (
            <div className="min-h-screen bg-gray-50 pb-20 animate-pulse">
                <div className="h-64 w-full bg-gray-300 rounded-b-3xl"></div>
                <div className="max-w-5xl mx-auto px-4 mt-8 space-y-8">
                    <div className="h-32 bg-gray-200 rounded-2xl"></div>
                    <div className="flex space-x-4"><div className="h-10 w-24 bg-gray-200 rounded-full"></div><div className="h-10 w-24 bg-gray-200 rounded-full"></div></div>
                    <div className="flex space-x-4"><div className="h-40 w-32 bg-gray-200 rounded-xl"></div><div className="h-40 w-32 bg-gray-200 rounded-xl"></div></div>
                </div>
            </div>
        );
    }

    const hasFeatured = !!featured_restaurant;
    const hasOpenNow = open_restaurants.length > 0;
    const hasPopular = popular_restaurants.length > 0;
    const hasSponsored = sponsored_restaurants.length > 0;

    return (
        <div className="min-h-screen bg-[#F9FAFB] pb-20 font-sans" dir="ltr">
            {/* Header / Hero */}
            <header className="relative pb-6 bg-white shadow-sm rounded-b-3xl">
                <div 
                    className={`h-64 w-full bg-cover bg-center relative rounded-b-3xl bg-gradient-to-br ${generateGradient(mall.id)}`}
                    style={cover_image ? { backgroundImage: `url(${cover_image})` } : {}}
                    role="img"
                    aria-label={`${name} cover image`}
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent rounded-b-3xl"></div>
                    <div className="absolute bottom-6 left-6 right-6 flex flex-col space-y-4">
                        <div className="flex items-center space-x-4">
                            {logo ? (
                                <img src={logo} alt={`${name} Logo`} className="h-20 w-20 rounded-full border-2 border-white shadow-xl object-cover bg-white" />
                            ) : (
                                <div className="h-20 w-20 rounded-full border-2 border-white shadow-xl bg-gray-800 text-white flex items-center justify-center font-bold text-2xl">
                                    {getInitials(name)}
                                </div>
                            )}
                            <div>
                                <h1 className="text-3xl font-extrabold text-white drop-shadow-md">{name}</h1>
                                {description && <p className="text-gray-200 text-sm mt-1 line-clamp-2 max-w-xl">{description}</p>}
                            </div>
                        </div>
                        
                        <div className="relative w-full max-w-md">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
                            </div>
                            <input
                                type="search"
                                aria-label="Search restaurants..."
                                className="block w-full pl-10 pr-10 py-3 border border-transparent rounded-2xl leading-5 bg-white/95 backdrop-blur placeholder-gray-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-all shadow-sm"
                                placeholder="Search restaurants inside the food court..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            {searchQuery && (
                                <button 
                                    onClick={() => setSearchQuery("")} 
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                                    aria-label="Clear search"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 mt-8 space-y-12">
                
                {/* Search Empty State */}
                {searchQuery && filteredMenus.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-3xl border border-gray-100 shadow-sm">
                        <div className="bg-gray-50 p-4 rounded-full mb-4">
                            <Search className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">No results found</h3>
                        <p className="text-gray-500 mb-4 text-sm max-w-xs">We couldn't find any restaurants matching "{searchQuery}". Try a different keyword.</p>
                        <button onClick={() => setSearchQuery("")} className="text-indigo-600 font-semibold px-4 py-2 hover:bg-indigo-50 rounded-lg transition">Clear Search</button>
                    </div>
                )}

                {/* 1. Featured Restaurant (Promoted Banner) */}
                {!searchQuery && hasFeatured && (
                    <section aria-labelledby="featured-title">
                        <div className="flex items-center gap-2 mb-4 px-1">
                            <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
                            <h2 id="featured-title" className="text-xl font-extrabold text-gray-900">Featured by {name}</h2>
                        </div>
                        <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-xl group border border-slate-800">
                            {/* Cover */}
                            <div className="absolute inset-0 z-0">
                                {featured_restaurant.cover_image ? (
                                    <img src={featured_restaurant.cover_image} alt="" className="w-full h-full object-cover opacity-45 group-hover:scale-105 transition duration-700" />
                                ) : (
                                    <div className={`w-full h-full bg-gradient-to-br ${generateGradient(featured_restaurant.id)} opacity-45`} />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent"></div>
                            </div>

                            {/* Details */}
                            <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-16 md:mt-24">
                                <div className="flex items-center space-x-4">
                                    {featured_restaurant.logo ? (
                                        <img src={featured_restaurant.logo} alt="" className="h-16 w-16 rounded-full border-2 border-white shadow-md object-cover bg-white" />
                                    ) : (
                                        <div className="h-16 w-16 rounded-full border-2 border-white bg-slate-800 text-white flex items-center justify-center font-bold text-lg">
                                            {getInitials(featured_restaurant.name)}
                                        </div>
                                    )}
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="bg-amber-500 text-slate-950 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                                                {featured_restaurant.featured_title || "Special Choice"}
                                            </span>
                                            {featured_restaurant.is_currently_open && (
                                                <span className="bg-emerald-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                                    OPEN
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-2xl font-black mt-1">{featured_restaurant.name}</h3>
                                        <p className="text-slate-300 text-sm mt-1 max-w-md line-clamp-2">
                                            {featured_restaurant.featured_description || featured_restaurant.settings?.description || "High quality dishes recommended by the Mall management."}
                                        </p>
                                    </div>
                                </div>

                                <Link 
                                    href={`/${featured_restaurant.slug}?mall=${mall.slug}`}
                                    onClick={() => trackClick("featured_restaurant_click", featured_restaurant.id)}
                                    style={featured_restaurant.settings?.accentColor ? { backgroundColor: featured_restaurant.settings.accentColor } : {}}
                                    className="w-full md:w-auto text-center shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                                >
                                    View Menu
                                </Link>
                            </div>
                        </div>
                    </section>
                )}

                {/* 2. Open Now ( Operating Status Awareness ) */}
                {!searchQuery && hasOpenNow && (
                    <section aria-labelledby="opennow-title">
                        <div className="flex items-center gap-2 mb-4 px-1">
                            <Clock className="h-5 w-5 text-emerald-500" />
                            <h2 id="opennow-title" className="text-xl font-bold text-gray-900">Open Now</h2>
                        </div>
                        <div className="flex space-x-4 overflow-x-auto pb-4 hide-scrollbar snap-x snap-mandatory">
                            {open_restaurants.map(menu => (
                                <Link 
                                    href={`/${menu.slug}?mall=${mall.slug}`}
                                    key={menu.id} 
                                    className="min-w-[240px] max-w-[240px] snap-start bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition block group"
                                >
                                    <div className="flex items-center gap-3">
                                        {menu.logo ? (
                                            <img src={menu.logo} alt="" className="h-12 w-12 rounded-full border border-gray-100 object-cover bg-white" />
                                        ) : (
                                            <div className="h-12 w-12 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
                                                {getInitials(menu.name)}
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-bold text-gray-900 text-sm truncate group-hover:text-indigo-600 transition-colors">{menu.name}</h3>
                                            <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 mt-0.5">
                                                ● {menu.operating_status_text}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="mt-3 text-xs text-gray-500 line-clamp-1">
                                        {menu.settings?.description || "Tap to explore current menu options."}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* 3. Popular Restaurants */}
                {!searchQuery && hasPopular && (
                    <section aria-labelledby="popular-title">
                        <div className="flex items-center gap-2 mb-4 px-1">
                            <Sparkles className="h-5 w-5 text-indigo-500" />
                            <h2 id="popular-title" className="text-xl font-bold text-gray-900">Popular Restaurants</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {popular_restaurants.map(menu => (
                                <Link 
                                    href={`/${menu.slug}?mall=${mall.slug}`}
                                    key={menu.id} 
                                    className="group bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition duration-300 block"
                                >
                                    <div className={`h-32 w-full relative overflow-hidden bg-gradient-to-br ${generateGradient(menu.id)}`}>
                                        {menu.cover_image && (
                                            <img src={menu.cover_image} alt="" className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition duration-500" loading="lazy" />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                {menu.logo ? (
                                                    <img src={menu.logo} alt="" className="h-8 w-8 rounded-full border border-white shadow-sm bg-white object-cover" />
                                                ) : (
                                                    <div className="h-8 w-8 rounded-full border border-white bg-white text-gray-900 flex items-center justify-center font-bold text-xs">
                                                        {getInitials(menu.name)}
                                                    </div>
                                                )}
                                                <h3 className="font-bold text-white text-base drop-shadow-sm">{menu.name}</h3>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3.5 flex items-center justify-between bg-white text-xs">
                                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${getStatusBadgeStyle(menu.operating_status)}`}>
                                            {menu.operating_status_badge}
                                        </span>
                                        <span className="text-gray-400">{menu.operating_status_text}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* 4. Sponsored Placements */}
                {!searchQuery && hasSponsored && (
                    <section aria-labelledby="sponsored-title">
                        <div className="flex items-center gap-2 mb-4 px-1">
                            <ShieldCheck className="h-5 w-5 text-amber-500" />
                            <h2 id="sponsored-title" className="text-xl font-bold text-gray-900">Sponsored Promos</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {sponsored_restaurants.map(menu => (
                                <Link 
                                    href={`/${menu.slug}?mall=${mall.slug}`}
                                    key={menu.id} 
                                    onClick={() => trackClick("sponsored_restaurant_click", menu.id)}
                                    className="group bg-white rounded-2xl p-4 shadow-sm border border-amber-100 hover:border-amber-300 transition duration-300 flex justify-between items-center gap-4 relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 font-black text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-bl-lg">
                                        Sponsored
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        {menu.logo ? (
                                            <img src={menu.logo} alt="" className="h-12 w-12 rounded-full border border-gray-150 object-cover bg-white" />
                                        ) : (
                                            <div className="h-12 w-12 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
                                                {getInitials(menu.name)}
                                            </div>
                                        )}
                                        <div>
                                            <h3 className="font-bold text-gray-900 text-sm group-hover:text-amber-600 transition-colors">{menu.name}</h3>
                                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1 max-w-[200px]">
                                                {menu.settings?.description || "Delicious meals waiting for you!"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="shrink-0 flex flex-col items-end gap-1.5">
                                        <span className={`px-2 py-0.5 rounded-full font-bold text-[8px] ${getStatusBadgeStyle(menu.operating_status)}`}>
                                            {menu.operating_status_badge}
                                        </span>
                                        <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-amber-500 transition-colors" />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* 5. Categories Selector */}
                {!searchQuery && categories && categories.length > 0 && (
                    <section aria-labelledby="categories-title">
                        <h2 id="categories-title" className="text-xl font-bold text-gray-900 px-1 mb-4">Categories</h2>
                        <div className="flex space-x-3 overflow-x-auto pb-2 hide-scrollbar px-1">
                            <button 
                                onClick={() => setSelectedCategory(null)}
                                aria-pressed={selectedCategory === null}
                                className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center ${selectedCategory === null ? 'bg-black text-white shadow-md' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'}`}
                            >
                                All Food
                            </button>
                            {categories.map(cat => (
                                <button 
                                    key={cat.id} 
                                    onClick={() => setSelectedCategory(cat.id)}
                                    aria-pressed={selectedCategory === cat.id}
                                    className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center ${selectedCategory === cat.id ? 'bg-black text-white shadow-md' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'}`}
                                >
                                    {cat.icon && <span className="mr-1.5">{cat.icon}</span>}
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* 6. All Restaurants (Sorted by Smart Ranking Score) */}
                {(!searchQuery || filteredMenus.length > 0) && (
                    <section aria-labelledby="restaurants-title">
                        <div className="flex items-center justify-between mb-4 px-1">
                            <h2 id="restaurants-title" className="text-xl font-bold text-gray-900">
                                {searchQuery ? "Search Results" : (selectedCategory ? "Filtered Restaurants" : "All Restaurants")}
                            </h2>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {filteredMenus.map(menu => (
                                <Link 
                                    href={`/${menu.slug}?mall=${mall.slug}`}
                                    key={menu.id} 
                                    className="group bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition duration-300 block"
                                >
                                    <div className={`h-36 w-full relative overflow-hidden bg-gradient-to-br ${generateGradient(menu.id)}`}>
                                        {menu.cover_image && (
                                            <img src={menu.cover_image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                        {/* Badges */}
                                        <div className="absolute top-3 left-3 flex gap-1.5 items-center">
                                            {menu.is_sponsored && (
                                                <span className="bg-amber-500 text-slate-950 font-bold text-[8px] px-1.5 py-0.5 rounded">
                                                    SPONSORED
                                                </span>
                                            )}
                                            <span className={`px-2 py-0.5 rounded font-bold text-[8px] ${getStatusBadgeStyle(menu.operating_status)}`}>
                                                {menu.operating_status_badge}
                                            </span>
                                        </div>

                                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                {menu.logo ? (
                                                    <img src={menu.logo} alt="" className="h-8 w-8 rounded-full border border-white shadow-sm bg-white object-cover" />
                                                ) : (
                                                    <div className="h-8 w-8 rounded-full border border-white bg-white text-gray-900 flex items-center justify-center font-bold text-xs">
                                                        {getInitials(menu.name)}
                                                    </div>
                                                )}
                                                <h3 className="font-bold text-white text-base drop-shadow-sm">{menu.name}</h3>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3.5 flex items-center justify-between bg-white text-xs">
                                        <p className="text-gray-400 truncate max-w-[150px]">
                                            {menu.settings?.description || "Tap to explore menu"}
                                        </p>
                                        <span className="text-gray-500 font-semibold">{menu.operating_status_text}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </main>

            {/* Product Preview Modal */}
            {selectedProduct && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setSelectedProduct(null)} aria-hidden="true"></div>
                    
                    <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl transform transition-all relative z-10 flex flex-col max-h-[90vh]">
                        <button 
                            onClick={() => setSelectedProduct(null)}
                            className="absolute top-4 right-4 z-20 bg-black/40 hover:bg-black/60 backdrop-blur text-white rounded-full p-1.5 transition focus:outline-none"
                            aria-label="Close modal"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div className={`h-64 w-full relative bg-gradient-to-br ${generateGradient(selectedProduct.id)} shrink-0`}>
                            {selectedProduct.image && (
                                <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
                            )}
                        </div>
                        
                        <div className="p-6 overflow-y-auto">
                            <div className="flex justify-between items-start mb-2">
                                <h2 id="modal-title" className="text-2xl font-bold text-gray-900">{selectedProduct.name}</h2>
                                {selectedProduct.price && (
                                    <span className="text-lg font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-xl shrink-0 ml-4">
                                        ${parseFloat(selectedProduct.price).toFixed(2)}
                                    </span>
                                )}
                            </div>
                            
                            {selectedProduct.category?.menu && (
                                <div className="flex items-center space-x-2 mb-6">
                                    <div className="text-sm bg-gray-150 text-gray-600 px-2.5 py-1 rounded-md font-medium">
                                        From {selectedProduct.category.menu.name}
                                    </div>
                                </div>
                            )}

                            {selectedProduct.description ? (
                                <p className="text-gray-600 leading-relaxed mb-8">{selectedProduct.description}</p>
                            ) : (
                                <p className="text-gray-400 italic mb-8">No description available.</p>
                            )}

                            <Link 
                                href={selectedProduct.category?.menu ? `/${selectedProduct.category.menu.slug}?mall=${mall.slug}` : "#"}
                                className="block w-full text-center bg-black hover:bg-gray-800 text-white py-3.5 rounded-xl font-bold text-base transition duration-300 shadow-md"
                            >
                                View Restaurant Menu
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <style jsx global>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
}
