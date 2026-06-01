import React, { useState } from "react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";

function HomeIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>; }
function GridIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>; }
function TagIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></svg>; }
function HeartIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>; }
function ShoppingBagIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>; }

const iconMap = {
  home: HomeIcon,
  grid: GridIcon,
  tag: TagIcon,
  heart: HeartIcon,
  "shopping-bag": ShoppingBagIcon,
};

export default function MarketplaceModernTemplate({ menu, categories, settings, runtime, builder }) {
  const primaryColor = settings.primaryColor || "#FF4500";
  const [activePage, setActivePage] = useState("home");
  const pages = Array.isArray(settings.pages) ? settings.pages : [];
  
  // Collect all items across categories for features/popular
  const allItems = categories?.flatMap(c => c.items?.map(i => ({...i, categoryName: c.name})) || []) || [];

  const renderHomePage = () => {
    return (
      <div className="flex flex-col gap-6 p-4">
        {/* Hero Search */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <h2 className="text-xl font-bold mb-3">{menu?.name || "Marketplace"}</h2>
          <div className="relative">
            <input 
              type="text" 
              placeholder="What are you craving?" 
              className="w-full bg-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': primaryColor }}
            />
            <div className="absolute right-3 top-3 text-gray-400">
              <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </div>
          </div>
        </div>

        {/* Featured Categories (Horizontal) */}
        <div>
          <h3 className="text-lg font-bold mb-3">Categories</h3>
          <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-hide">
            {categories?.map((cat, i) => (
              <div key={i} className="flex-shrink-0 w-24 flex flex-col items-center gap-2 cursor-pointer" onClick={() => setActivePage("categories")}>
                <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden shadow-sm border border-gray-200">
                  {cat.image ? (
                    <img src={resolveAssetUrl(cat.image)} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">IMG</div>
                  )}
                </div>
                <span className="text-xs font-semibold text-center truncate w-full">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Items */}
        <div>
          <h3 className="text-lg font-bold mb-3">Popular Near You</h3>
          <div className="flex flex-col gap-4">
            {allItems.slice(0, 5).map((item, i) => (
              <div key={i} className="flex gap-4 bg-white p-3 rounded-2xl shadow-sm border border-gray-100 cursor-pointer" onClick={() => runtime?.addToCart?.(item.id)}>
                <div className="w-24 h-24 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                  {item.image ? <img src={resolveAssetUrl(item.image)} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-300">N/A</div>}
                </div>
                <div className="flex flex-col flex-1 justify-center">
                  <h4 className="font-bold text-sm line-clamp-1">{item.name}</h4>
                  <p className="text-xs text-gray-500 line-clamp-1 mt-1">{item.categoryName}</p>
                  <div className="mt-2 text-sm font-bold" style={{ color: primaryColor }}>
                    {formatPrice(item.price, settings, "en")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderCategoriesPage = () => {
    return (
      <div className="p-4 pb-20">
        <h2 className="text-2xl font-bold mb-6">All Categories</h2>
        <div className="grid grid-cols-2 gap-4">
          {categories?.map((cat, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col cursor-pointer active:scale-95 transition-transform">
              <div className="h-32 bg-gray-100 relative">
                 {cat.image && <img src={resolveAssetUrl(cat.image)} className="w-full h-full object-cover" />}
                 <div className="absolute inset-0 bg-black/20"></div>
              </div>
              <div className="p-3 text-center">
                <span className="font-bold text-sm">{cat.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderOffersPage = () => {
    return (
      <div className="p-4 h-full flex flex-col">
        <h2 className="text-2xl font-bold mb-6">Latest Offers</h2>
        <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-500 gap-4">
           <TagIcon className="w-16 h-16 text-gray-300" />
           <p>No active promotions at the moment.<br/>Check back later!</p>
        </div>
      </div>
    );
  };

  const renderFavoritesPage = () => {
    return (
      <div className="p-4 h-full flex flex-col">
        <h2 className="text-2xl font-bold mb-6">Your Favorites</h2>
        <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-500 gap-4">
           <HeartIcon className="w-16 h-16 text-gray-300" />
           <p>You haven't saved any items yet.<br/>Tap the heart icon on your favorite dishes!</p>
        </div>
      </div>
    );
  };

  const renderCartPage = () => {
    return (
      <div className="p-4 h-full flex flex-col">
        <h2 className="text-2xl font-bold mb-6">Your Cart</h2>
        <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-500 gap-4">
           <ShoppingBagIcon className="w-16 h-16 text-gray-300" />
           <p>Your cart is empty.<br/>Add some delicious items from our menu!</p>
           <button 
             className="mt-4 px-6 py-3 rounded-full font-bold text-white shadow-lg active:scale-95 transition-transform" 
             style={{ backgroundColor: primaryColor }}
             onClick={() => setActivePage("home")}
           >
             Browse Menu
           </button>
        </div>
      </div>
    );
  };

  const renderActivePage = () => {
    switch (activePage) {
      case "home": return renderHomePage();
      case "categories": return renderCategoriesPage();
      case "offers": return renderOffersPage();
      case "favorites": return renderFavoritesPage();
      case "cart": return renderCartPage();
      default: return renderHomePage();
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col font-sans select-none bg-gray-50 text-gray-900">
      {/* Scrollable Main Content Area */}
      <div className="flex-1 overflow-y-auto pb-20 scrollbar-hide">
        {renderActivePage()}
      </div>

      {/* Bottom Navigation Bar */}
      {pages.length > 0 && (
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 pb-safe pt-2 flex justify-around items-center shadow-[0_-4px_10px_rgba(0,0,0,0.03)] z-40">
          {pages.map((p) => {
            const Icon = iconMap[p.meta?.icon] || iconMap["home"];
            const isActive = activePage === p.id;
            return (
              <button 
                key={p.id}
                onClick={() => setActivePage(p.id)}
                className="flex flex-col items-center gap-1 min-w-[64px] p-2"
                style={{ color: isActive ? primaryColor : "#9CA3AF" }}
              >
                <Icon className="w-6 h-6 transition-transform" style={{ transform: isActive ? 'scale(1.1)' : 'scale(1)' }} />
                <span className="text-[10px] font-bold tracking-wide">{p.meta?.navigationLabel}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
