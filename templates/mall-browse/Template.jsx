"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";
import { isItemAvailable } from "../../lib/menu/itemAvailability";
import { useI18n } from "../../lib/i18n/useI18n";
import { ArrowRight, Heart, Search, Plus } from "lucide-react";

export default function MallBrowseTemplate({ menu, categories, settings, runtime, builder }) {
  const { t, dir, locale } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const mallSlug = searchParams?.get("mall") || menu?.mall?.slug || "";

  const [mallData, setMallData] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");

  useEffect(() => {
    if (mallSlug) {
      menuApi.getPublicMall(mallSlug)
        .then((res) => {
          if (res?.data) {
            setMallData(res.data);
          }
        })
        .catch((err) => console.error("Failed to fetch public mall data:", err));
    }
  }, [mallSlug]);

  const allItems = useMemo(() => {
    return (categories || []).flatMap((c) =>
      (c.items || []).map((i) => ({
        ...i,
        categoryId: String(c.id),
        categoryName: c.name,
      }))
    );
  }, [categories]);

  const filteredItems = useMemo(() => {
    let items = allItems;
    if (selectedCategoryId !== "all") {
      items = items.filter((i) => String(i.categoryId) === selectedCategoryId);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.description || "").toLowerCase().includes(q)
      );
    }
    return items;
  }, [allItems, searchQuery, selectedCategoryId]);

  const sectionTitle =
    selectedCategoryId === "all"
      ? t("menu.nav.menu")
      : (categories.find((c) => String(c.id) === selectedCategoryId)?.name || t("menu.search.resultsTitle"));

  return (
    <div
      dir={dir}
      className="min-h-screen bg-white text-slate-900 pb-32 font-sans"
    >
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white px-4 py-3 flex items-center justify-between border-b border-slate-100">
        <button 
          onClick={() => mallSlug ? router.push(`/mall/${mallSlug}`) : router.back()}
          className="p-2 -mr-2 text-slate-800 hover:bg-slate-50 rounded-full transition-colors"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
        
        <div className="flex items-center gap-2">
          {menu?.settings?.logo ? (
             <img src={resolveAssetUrl(menu.settings.logo)} alt={menu.name} className="w-8 h-8 rounded-full border border-slate-100 object-cover" />
          ) : null}
          <h1 className="text-sm font-extrabold">{menu.name}</h1>
        </div>
        
        <button className="p-2 -ml-2 text-slate-800 hover:bg-slate-50 rounded-full transition-colors">
          <Heart className="w-5 h-5" />
        </button>
      </header>

      <div className="max-w-md mx-auto mt-2">
        {/* Category Tabs */}
        <div className="flex gap-4 overflow-x-auto px-4 py-3 scrollbar-none snap-x snap-mandatory border-b border-slate-50">
          <button
            onClick={() => setSelectedCategoryId("all")}
            className={`whitespace-nowrap text-sm font-bold pb-2 border-b-2 transition-all ${
              selectedCategoryId === "all"
                ? "border-[#00A082] text-[#00A082]"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {t("menu.search.all")}
          </button>
          {(categories || []).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(String(cat.id))}
              className={`whitespace-nowrap text-sm font-bold pb-2 border-b-2 transition-all ${
                selectedCategoryId === String(cat.id)
                  ? "border-[#00A082] text-[#00A082]"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="px-4 mt-4 space-y-6">
          {/* Promo Banner */}
          {selectedCategoryId === "all" && !searchQuery && (
            <div className="relative rounded-2xl bg-[#2A2522] text-white p-5 flex items-center justify-between overflow-hidden shadow-sm">
                <div className="z-10 w-2/3">
                    <h2 className="text-base font-extrabold mb-1" dangerouslySetInnerHTML={{ __html: t("menu.mall.promoTitle") }} />
                    <button className="mt-3 bg-[#00A082] hover:bg-[#008c72] text-white text-xs font-bold px-5 py-2 rounded-lg transition-colors">
                        {t("menu.nav.orderNow")}
                    </button>
                </div>
                <div className="absolute left-0 top-0 bottom-0 w-1/2">
                    {menu?.cover ? (
                        <img src={resolveAssetUrl(menu.cover)} alt="" className="w-full h-full object-cover opacity-90 mix-blend-luminosity" />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-r from-transparent to-[#2A2522]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#2A2522]"></div>
                </div>
            </div>
          )}

          {/* Section Title */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
                {sectionTitle}
            </h2>
            <button onClick={() => setSearchQuery(searchQuery ? "" : " ")} className="text-slate-400 p-1">
                <Search className="w-4 h-4" />
            </button>
          </div>

          {searchQuery !== "" && (
             <div className="mb-4">
                 <input
                    type="text"
                    placeholder={t("menu.search.searchMeal")}
                    value={searchQuery.trim()}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm outline-none focus:border-[#00A082] transition-colors"
                />
             </div>
          )}

          {/* Product List */}
          {filteredItems.length > 0 ? (
            <div className="space-y-4">
              {filteredItems.map((item) => {
                const unavailable = !isItemAvailable(item);
                return (
                <div
                  key={item.id}
                  onClick={() => runtime?.openCustomize?.(item.id)}
                  className={`flex gap-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm cursor-pointer active:scale-[0.98] transition-transform${unavailable ? " opacity-75" : ""}`}
                >
                  {/* Right Side (Text) */}
                  <div className="flex-1 py-1 flex flex-col justify-between">
                    <div>
                        <h3 className="font-extrabold text-sm text-slate-900 line-clamp-1">{item.name}</h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {item.description || t("menu.item.defaultDescriptionMeal")}
                        </p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                        <span className="text-sm font-extrabold text-slate-900">
                            {formatPrice(item.price, settings, locale)}
                        </span>
                        {unavailable ? (
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">
                            {t("menu.cart.unavailable")}
                          </span>
                        ) : (
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                runtime?.addToCart?.(item.id);
                            }}
                            className="bg-[#00A082] text-white p-1 rounded-full shadow-sm hover:bg-[#008c72] transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                        )}
                    </div>
                  </div>
                  
                  {/* Left Side (Image) */}
                  <div className="w-28 h-28 rounded-xl overflow-hidden shrink-0 bg-slate-50 relative border border-slate-100/50">
                    {item.image ? (
                        <img
                            src={resolveAssetUrl(item.image)}
                            alt={item.name}
                            className={`w-full h-full object-cover${unavailable ? " grayscale-[35%]" : ""}`}
                            loading="lazy"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">🍔</div>
                    )}
                  </div>
                </div>
              );})}
            </div>
          ) : (
            <div className="text-center py-12">
              <span className="text-4xl block mb-3">🍽️</span>
              <p className="text-slate-500 font-semibold text-sm">{t("menu.mall.noMealsMatch")}</p>
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        .scrollbar-none::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-none {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
