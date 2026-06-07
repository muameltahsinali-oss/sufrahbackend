"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, X, ChevronRight, Info } from "lucide-react";

export default function MallExperience({ mall }) {
    const { name = "Mall", cover_image = null, logo = null, description = "", categories = [], announcements = [], menus = [], trending_products = [], popular_restaurants = [] } = mall || {};
    
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const filteredMenus = useMemo(() => {
        let result = menus || [];
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(menu => menu.name.toLowerCase().includes(q));
        }
        return result;
    }, [menus, searchQuery]);

    // Accessibility keydown for closing modal
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && selectedProduct) {
                setSelectedProduct(null);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedProduct]);

    // Fallback Image Generators
    const getInitials = (str) => str ? str.substring(0, 2).toUpperCase() : "NA";
    const generateGradient = (id) => {
        const colors = [
            'from-blue-400 to-indigo-500', 'from-pink-400 to-rose-500', 
            'from-emerald-400 to-teal-500', 'from-orange-400 to-amber-500',
            'from-violet-400 to-fuchsia-500'
        ];
        return colors[(id || 0) % colors.length];
    };

    if (!isMounted) {
        // Basic skeleton layout for initial load to prevent layout shifts
        return <div className="min-h-screen bg-gray-50 pb-20 animate-pulse">
             <div className="h-56 w-full bg-gray-300 rounded-b-3xl"></div>
             <div className="max-w-5xl mx-auto px-4 mt-8 space-y-8">
                 <div className="h-32 bg-gray-200 rounded-2xl"></div>
                 <div className="flex space-x-4"><div className="h-10 w-24 bg-gray-200 rounded-full"></div><div className="h-10 w-24 bg-gray-200 rounded-full"></div></div>
                 <div className="flex space-x-4"><div className="h-40 w-32 bg-gray-200 rounded-xl"></div><div className="h-40 w-32 bg-gray-200 rounded-xl"></div></div>
             </div>
        </div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20 font-sans" dir="ltr">
            {/* Header / Hero */}
            <header className="relative pb-6 bg-white shadow-sm rounded-b-3xl">
                <div 
                    className={`h-56 w-full bg-cover bg-center relative rounded-b-3xl bg-gradient-to-br ${generateGradient(mall.id)}`}
                    style={cover_image ? { backgroundImage: `url(${cover_image})` } : {}}
                    role="img"
                    aria-label={`${name} cover image`}
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent rounded-b-3xl"></div>
                    <div className="absolute bottom-6 left-6 right-6 flex flex-col space-y-4">
                        <div className="flex items-center space-x-4">
                            {logo ? (
                                <img src={logo} alt={`${name} Logo`} className="h-16 w-16 rounded-full border-2 border-white shadow-lg object-cover bg-white" />
                            ) : (
                                <div className="h-16 w-16 rounded-full border-2 border-white shadow-lg bg-gray-800 text-white flex items-center justify-center font-bold text-xl">
                                    {getInitials(name)}
                                </div>
                            )}
                            <div>
                                <h1 className="text-3xl font-bold text-white drop-shadow-md">{name}</h1>
                                {description && <p className="text-gray-200 text-sm mt-1 line-clamp-1">{description}</p>}
                            </div>
                        </div>
                        
                        <div className="relative w-full max-w-md">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
                            </div>
                            <input
                                type="search"
                                aria-label="Search restaurants or categories"
                                className="block w-full pl-10 pr-10 py-3 border border-transparent rounded-xl leading-5 bg-white/95 backdrop-blur placeholder-gray-500 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 sm:text-sm transition-all shadow-sm"
                                placeholder="Search restaurants..."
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
                        <button onClick={() => setSearchQuery("")} className="text-blue-600 font-medium px-4 py-2 hover:bg-blue-50 rounded-lg transition">Clear Search</button>
                    </div>
                )}

                {/* Announcements */}
                {!searchQuery && (
                    <section aria-labelledby="announcements-title">
                        <h2 id="announcements-title" className="text-xl font-bold mb-4 text-gray-900 px-1">What's New</h2>
                        {announcements && announcements.length > 0 ? (
                            <div className="flex space-x-4 overflow-x-auto pb-4 hide-scrollbar snap-x snap-mandatory">
                                {announcements.map((ann, idx) => (
                                    <div key={ann.id} className={`min-w-[300px] max-w-[320px] snap-center rounded-2xl shadow-sm p-6 text-white bg-gradient-to-br ${generateGradient(idx + 5)}`}>
                                        <h3 className="font-bold text-lg mb-2">{ann.title}</h3>
                                        <p className="text-white/90 text-sm leading-relaxed">{ann.content}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-6 text-center text-gray-500 text-sm flex items-center justify-center space-x-2">
                                <Info className="h-4 w-4" /> <span>No new announcements today.</span>
                            </div>
                        )}
                    </section>
                )}

                {/* Categories */}
                {!searchQuery && categories && categories.length > 0 && (
                    <section aria-labelledby="categories-title">
                        <h2 id="categories-title" className="text-xl font-bold text-gray-900 px-1 mb-4">Categories</h2>
                        <div className="flex space-x-3 overflow-x-auto pb-2 hide-scrollbar px-1">
                            <button 
                                onClick={() => setSelectedCategory(null)}
                                aria-pressed={selectedCategory === null}
                                className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center ${selectedCategory === null ? 'bg-black text-white shadow-md' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'}`}
                            >
                                All
                            </button>
                            {categories.map(cat => (
                                <button 
                                    key={cat.id} 
                                    onClick={() => setSelectedCategory(cat.id)}
                                    aria-pressed={selectedCategory === cat.id}
                                    className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center ${selectedCategory === cat.id ? 'bg-black text-white shadow-md' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'}`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* Trending Products */}
                {!searchQuery && !selectedCategory && (
                    <section aria-labelledby="trending-products-title">
                        <div className="flex items-center justify-between mb-4 px-1">
                            <h2 id="trending-products-title" className="text-xl font-bold text-gray-900">Trending Right Now</h2>
                        </div>
                        {trending_products && trending_products.length > 0 ? (
                            <div className="flex space-x-4 overflow-x-auto pb-4 hide-scrollbar snap-x snap-mandatory">
                                {trending_products.map(product => (
                                    <button 
                                        key={product.id} 
                                        onClick={() => setSelectedProduct(product)}
                                        aria-label={`View details for ${product.name}`}
                                        className="min-w-[160px] max-w-[160px] snap-start flex flex-col text-left group focus:outline-none"
                                    >
                                        <div className="h-36 w-full bg-gray-100 rounded-2xl mb-3 overflow-hidden relative shadow-sm border border-black/5 group-hover:shadow-md transition duration-300 group-focus:ring-2 group-focus:ring-blue-500">
                                            {product.image ? (
                                                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
                                            ) : (
                                                <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${generateGradient(product.id)} text-white font-bold opacity-80`}>
                                                    {getInitials(product.name)}
                                                </div>
                                            )}
                                            {product.price && (
                                                <div className="absolute bottom-2 left-2 bg-white/95 backdrop-blur shadow-sm px-2.5 py-1 rounded-lg text-xs font-bold text-gray-900">
                                                    ${parseFloat(product.price).toFixed(2)}
                                                </div>
                                            )}
                                        </div>
                                        <h3 className="font-bold text-gray-900 text-sm line-clamp-1 group-hover:text-blue-600 transition-colors">{product.name}</h3>
                                        {product.category?.menu && (
                                            <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                                                From {product.category.menu.name}
                                            </p>
                                        )}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-8 text-center text-gray-500 text-sm">
                                No trending products at the moment. Check back later!
                            </div>
                        )}
                    </section>
                )}

                {/* Popular Restaurants / Filtered Results */}
                {(!searchQuery || filteredMenus.length > 0) && (
                    <section aria-labelledby="restaurants-title">
                        <div className="flex items-center justify-between mb-4 px-1">
                            <h2 id="restaurants-title" className="text-xl font-bold text-gray-900">
                                {searchQuery ? "Search Results" : (selectedCategory ? "Filtered Restaurants" : "Popular Restaurants")}
                            </h2>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {(searchQuery || selectedCategory ? filteredMenus : (popular_restaurants || menus)).map(menu => (
                                <Link 
                                    href={`/${menu.slug}?mall=${mall.slug}`}
                                    key={menu.id} 
                                    aria-label={`Open menu for ${menu.name}`}
                                    className="group bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition duration-300 block focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <div className={`h-40 w-full relative overflow-hidden bg-gradient-to-br ${generateGradient(menu.id)}`}>
                                        {menu.cover_image && (
                                            <img src={menu.cover_image} alt={`${menu.name} cover`} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                {menu.logo ? (
                                                    <img src={menu.logo} alt="Logo" className="h-10 w-10 rounded-full border border-white shadow-sm bg-white object-cover" />
                                                ) : (
                                                    <div className="h-10 w-10 rounded-full border border-white shadow-sm bg-white text-gray-900 flex items-center justify-center font-bold text-sm">
                                                        {getInitials(menu.name)}
                                                    </div>
                                                )}
                                                <h3 className="font-bold text-white text-lg drop-shadow-sm">{menu.name}</h3>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-4 flex items-center justify-between bg-white">
                                        <p className="text-sm text-gray-500 font-medium">Tap to explore menu</p>
                                        <div className="h-8 w-8 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors duration-300">
                                            <ChevronRight className="w-4 h-4" />
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </main>

            {/* Product Preview Modal (Sheet on mobile, Modal on desktop) */}
            {selectedProduct && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setSelectedProduct(null)} aria-hidden="true"></div>
                    
                    <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl transform transition-all relative z-10 flex flex-col max-h-[90vh]">
                        <button 
                            onClick={() => setSelectedProduct(null)}
                            className="absolute top-4 right-4 z-20 bg-black/40 hover:bg-black/60 backdrop-blur text-white rounded-full p-1.5 transition focus:outline-none focus:ring-2 focus:ring-white"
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
                                    <span className="text-lg font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-xl shrink-0 ml-4">
                                        ${parseFloat(selectedProduct.price).toFixed(2)}
                                    </span>
                                )}
                            </div>
                            
                            {selectedProduct.category?.menu && (
                                <div className="flex items-center space-x-2 mb-6">
                                    <div className="text-sm bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md font-medium">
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
                                className="block w-full text-center bg-black hover:bg-gray-800 text-white py-3.5 rounded-xl font-bold text-base transition duration-300 shadow-md focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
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
