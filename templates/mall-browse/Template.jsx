"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";

// SVG Icons
const SearchIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const XIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
const StarIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const ArrowLeftIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>;
const StoreIcon = (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M12 7v15"/></svg>;

function getItemMeta(id) {
  const n = id ? String(id).charCodeAt(0) + String(id).charCodeAt(1 % String(id).length) : 0;
  return {
    rating: (4.2 + (n % 8) * 0.1).toFixed(1),
    time: 15 + (n % 15),
  };
}

export default function MallBrowseTemplate({ menu, categories, settings, runtime, builder }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mallSlug = searchParams?.get("mall") || "";

  const primaryColor = settings?.primaryColor || "#6366f1";
  const isBuilder = !!builder?.enabled;

  const [mallData, setMallData] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");

  // Fetch Mall context to show sibling restaurants & mall name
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

  const restaurants = mallData?.menus || [];

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-slate-50 text-right pb-32 font-sans selection:bg-indigo-500 selection:text-white"
    >
      {/* View-Only Top Announcement Bar */}
      <div className="bg-amber-500 text-white text-xs font-semibold py-2 px-4 text-center sticky top-0 z-40 shadow-sm flex items-center justify-center gap-1.5 animate-pulse">
        <span>📢</span>
        <span>هذه القائمة للعرض فقط — يرجى الطلب مباشرة من الكاونتر أو عبر مسح الرمز الخاص بالطاولة</span>
      </div>

      {/* Header / Banner */}
      <div className="relative h-48 bg-slate-900 overflow-hidden flex flex-col justify-end p-6 text-white">
        {menu?.cover ? (
          <img
            src={resolveAssetUrl(menu.cover)}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-40 blur-[1px]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 opacity-80" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white border border-white/20 overflow-hidden flex-shrink-0 shadow-lg p-0.5">
            {menu?.settings?.logo ? (
              <img
                src={resolveAssetUrl(menu.settings.logo)}
                alt={menu.name}
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <div className="w-full h-full bg-slate-200 text-slate-800 font-bold flex items-center justify-center text-xl">
                {menu?.name ? menu.name.slice(0, 2) : "M"}
              </div>
            )}
          </div>
          <div>
            <span className="inline-flex items-center gap-1 bg-white/10 backdrop-blur-md text-[10px] font-bold px-2 py-0.5 rounded-full mb-1 border border-white/10 text-indigo-200">
              🏬 {mallData?.name || "صالة طعام المول"}
            </span>
            <h1 className="text-xl font-bold tracking-tight">{menu.name}</h1>
            <p className="text-xs text-slate-300 mt-0.5">أهلاً بك في منيو مطعمنا الإلكتروني</p>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 mt-6 space-y-6">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="ابحث عن وجبة..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-4 pr-11 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-right shadow-sm"
          />
          <SearchIcon className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-400" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              <XIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Categories Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory">
          <button
            onClick={() => setSelectedCategoryId("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap snap-start transition-all cursor-pointer ${
              selectedCategoryId === "all"
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            الكل
          </button>
          {(categories || []).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(String(cat.id))}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap snap-start transition-all cursor-pointer ${
                selectedCategoryId === String(cat.id)
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-3.5">
            {filteredItems.map((item) => {
              const meta = getItemMeta(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedProduct(item)}
                  className="bg-white rounded-3xl p-3 shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all cursor-pointer group active:scale-[0.98]"
                >
                  <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-100 mb-3 border border-slate-50">
                    {item.image ? (
                      <img
                        src={resolveAssetUrl(item.image)}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl">🍔</div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400">
                      <StarIcon className="text-amber-400 fill-amber-400" />
                      <span className="font-semibold text-slate-600">{meta.rating}</span>
                      <span>•</span>
                      <span>{meta.time} دقيقة</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-600">
                      {formatPrice(item.price, settings, "en")}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                      عرض
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center text-slate-400 text-xs shadow-sm">
            لا توجد وجبات تطابق بحثك حالياً.
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs transition-all animate-fade-in" role="dialog" aria-modal="true">
          <div className="absolute inset-0" onClick={() => setSelectedProduct(null)} />
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative z-10 flex flex-col max-h-[85vh] animate-slide-up">
            {/* Modal Header */}
            <div className="relative h-56 bg-slate-100">
              {selectedProduct.image ? (
                <img
                  src={resolveAssetUrl(selectedProduct.image)}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-7xl bg-indigo-50">🍔</div>
              )}
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 bg-slate-950/40 hover:bg-slate-950/60 backdrop-blur text-white rounded-full p-2 transition cursor-pointer"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto flex-1 text-right">
              <div className="flex items-start justify-between gap-4 mb-2">
                <h2 className="text-xl font-bold text-slate-900">{selectedProduct.name}</h2>
                <span className="text-base font-black text-indigo-600 whitespace-nowrap bg-indigo-50 px-3 py-1 rounded-xl">
                  {formatPrice(selectedProduct.price, settings, "en")}
                </span>
              </div>

              {selectedProduct.description ? (
                <p className="text-slate-600 text-xs leading-relaxed mb-6 mt-2">
                  {selectedProduct.description}
                </p>
              ) : (
                <p className="text-slate-400 text-xs italic mb-6 mt-2">لا يوجد وصف متاح لهذه الوجبة.</p>
              )}

              {/* Option Groups */}
              {(selectedProduct.option_groups || selectedProduct.optionGroups || []).length > 0 && (
                <div className="space-y-4 mb-6">
                  <h3 className="font-bold text-xs text-slate-900 border-b border-slate-100 pb-2">الخيارات المتاحة</h3>
                  {(selectedProduct.option_groups || selectedProduct.optionGroups || []).map((group) => (
                    <div key={group.id} className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-700">{group.name}</span>
                        <span className="text-[10px] text-slate-400">
                          {group.required ? "مطلوب" : "اختياري"}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(group.options || []).map((option) => (
                          <span
                            key={option.id}
                            className="bg-slate-50 border border-slate-100 text-slate-600 text-[10px] font-semibold px-2.5 py-1 rounded-lg"
                          >
                            {option.name}
                            {Number(option.price_delta) > 0 && ` (+${formatPrice(option.price_delta, settings, "en")})`}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* View Only Message in Modal */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center mt-4">
                <div className="text-sm font-bold text-slate-800 mb-1">📋 قائمة عرض فقط</div>
                <div className="text-[10px] text-slate-500 leading-relaxed">
                  هذا المطعم جزء من صالة طعام المول. لطلب هذه الوجبة، يرجى التوجه إلى كاونتر المطعم وطلبها بالاسم أو مسح رمز الاستجابة السريع (QR) المتواجد على طاولتك.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sibling Restaurants Navigation (Bottom Bar) */}
      {restaurants.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-lg border-t border-slate-200/50 shadow-[0_-8px_24px_rgba(0,0,0,0.04)] px-4 py-3">
          <div className="max-w-md mx-auto">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 text-center">
              مطاعم أخرى في {mallData?.name || "المول"}
            </h3>
            <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none justify-start">
              {restaurants.map((item) => {
                const isCurrent = String(item.slug) === String(menu.slug);
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (!isCurrent) {
                        router.push(`/menu/${item.slug}?mall=${mallSlug}`);
                      }
                    }}
                    className={`flex items-center gap-1.5 rounded-full py-1.5 px-3 whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
                      isCurrent
                        ? "bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-600 ring-offset-2"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <div className="w-5 h-5 rounded-full overflow-hidden bg-white flex-shrink-0 flex items-center justify-center border border-black/5">
                      {item.logo ? (
                        <img
                          src={resolveAssetUrl(item.logo)}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <StoreIcon className="h-3 w-3 text-slate-500" />
                      )}
                    </div>
                    <span className="text-[11px] font-bold">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .scrollbar-none::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-none {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.2s ease-out forwards;
        }
        .animate-slide-up {
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}
