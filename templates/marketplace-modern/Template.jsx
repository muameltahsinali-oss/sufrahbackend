import React, { useState, useMemo } from "react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";

// --- Icons ---
function MapPinIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>; }
function ChevronDownIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>; }
function BellIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>; }
function SearchIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>; }
function MicIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>; }
function HeartIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>; }
function ClockIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>; }
function StarIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>; }

// Bottom Nav Icons
function CompassIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>; }
function GridNavIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>; }
function ShoppingBagIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>; }
function UserIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function TagIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>; }

const iconMap = {
  home: CompassIcon,
  categories: GridNavIcon,
  offers: SearchIcon,
  favorites: HeartIcon,
  cart: ShoppingBagIcon,
};

export default function MarketplaceModernTemplate({ menu, categories, settings, runtime, builder }) {
  const primaryColor = settings.primaryColor || "#FF4500";
  const [activePage, setActivePage] = useState("home");
  const pages = Array.isArray(settings.pages) ? settings.pages : [];
  
  // Flatten items for features/popular
  const allItems = useMemo(() => {
    return categories?.flatMap(c => c.items?.map(i => ({...i, categoryName: c.name})) || []) || [];
  }, [categories]);

  // Helper to generate a random rating and time based on item ID (for demo consistency)
  const getItemMeta = (id) => {
    const num = id ? id.toString().charCodeAt(0) : 0;
    const rating = (4.0 + (num % 10) * 0.1).toFixed(1);
    const reviews = 100 + (num * 13 % 400);
    const time = 15 + (num % 30);
    return { rating, reviews, time };
  };

  const renderHomePage = () => {
    return (
      <div className="flex flex-col gap-6 p-4">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1 cursor-pointer">
            <MapPinIcon className="w-5 h-5" style={{ color: primaryColor }} />
            <span className="font-bold text-sm tracking-tight">{menu?.settings?.extras?.heroLocation || "Current Location"}</span>
            <ChevronDownIcon className="w-4 h-4 text-gray-400" />
          </div>
          <div className="relative cursor-pointer">
            <BellIcon className="w-6 h-6 text-gray-900" />
            <span className="absolute top-0 right-0 w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }}></span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <SearchIcon className="w-5 h-5" />
          </div>
          <input 
            type="text" 
            placeholder={`Search ${menu?.name || "menu"}...`}
            className="w-full bg-white rounded-full pl-12 pr-12 py-3.5 text-sm font-medium shadow-sm border border-gray-100 focus:outline-none focus:ring-2"
            style={{ '--tw-ring-color': primaryColor }}
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: primaryColor }}>
            <MicIcon className="w-5 h-5" />
          </div>
        </div>

        {/* Promotions Carousel */}
        <div 
          className="relative rounded-3xl p-5 text-white overflow-hidden shadow-sm"
          style={{ background: `linear-gradient(135deg, ${primaryColor}, #FF8C00)` }}
        >
          <div className="relative z-10 w-2/3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/90 mb-1">
              Use code FIRST50 at checkout
            </p>
            <h3 className="text-xl font-extrabold leading-tight mb-4 drop-shadow-sm">
              Get 50% Off<br/>Your First Order!
            </h3>
            <button className="bg-black text-white text-xs font-bold px-4 py-2 rounded-full active:scale-95 transition-transform">
              Order Now
            </button>
          </div>
          {/* Decorative shapes/emojis for the banner */}
          <div className="absolute right-2 top-2 text-6xl opacity-90 rotate-12 drop-shadow-lg">
            🍔
          </div>
          <div className="absolute right-16 bottom-0 text-5xl opacity-90 -rotate-12 drop-shadow-lg">
            🍟
          </div>
        </div>

        {/* Horizontal Category Rail */}
        <div>
          <div className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 scrollbar-hide">
            {categories?.map((cat, i) => (
              <div 
                key={i} 
                className="flex-shrink-0 flex flex-col items-center gap-2 cursor-pointer active:scale-95 transition-transform" 
                onClick={() => {}}
              >
                <div className="w-16 h-16 rounded-[20px] bg-white overflow-hidden shadow-sm border border-gray-100 flex items-center justify-center p-2">
                  {cat.image ? (
                    <img src={resolveAssetUrl(cat.image)} className="w-full h-full object-contain drop-shadow-sm" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold text-xs uppercase text-center break-words">{cat.name.slice(0, 3)}</div>
                  )}
                </div>
                <span className="text-xs font-bold text-gray-800 text-center">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Picks Section */}
        <div className="pb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">Top picks for you</h3>
            <span className="text-xs font-bold px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full cursor-pointer">See all</span>
          </div>
          
          <div className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 scrollbar-hide">
            {allItems.slice(0, 6).map((item, i) => {
              const { rating, reviews, time } = getItemMeta(item.id);
              return (
                <div 
                  key={i} 
                  className="w-64 flex-shrink-0 flex flex-col cursor-pointer group"
                  onClick={() => runtime?.addToCart?.(item.id)}
                >
                  <div className="w-full h-40 relative rounded-[24px] overflow-hidden bg-gray-200 mb-3">
                    {item.image ? (
                      <img src={resolveAssetUrl(item.image)} className="w-full h-full object-cover transition-transform duration-500 group-active:scale-105" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                    )}
                    
                    {/* Time Pill */}
                    <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                      <ClockIcon className="w-3 h-3 text-gray-900" />
                      <span className="text-[10px] font-bold text-gray-900">{time} min</span>
                    </div>

                    {/* Heart Icon */}
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md p-1.5 rounded-full shadow-sm">
                      <HeartIcon className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                  
                  <div className="flex flex-col px-1">
                    <h4 className="font-extrabold text-gray-900 text-base leading-tight mb-1 truncate">{item.name}</h4>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-bold text-gray-500 truncate max-w-[120px]">{menu?.name}</span>
                      <div className="flex items-center gap-0.5 text-xs font-bold text-gray-700">
                        <StarIcon className="w-3 h-3 text-yellow-400" />
                        <span>{rating}</span>
                        <span className="text-gray-400 font-medium">({reviews}+)</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[11px] font-bold text-gray-400">$0 Delivery fee over $26</span>
                      <div className="bg-black text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">
                        {formatPrice(item.price, settings, "en")}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    );
  };

  const renderCategoriesPage = () => {
    return (
      <div className="p-4 pb-20">
        <h2 className="text-2xl font-extrabold mb-6 tracking-tight">Categories</h2>
        <div className="grid grid-cols-2 gap-4">
          {categories?.map((cat, i) => (
            <div key={i} className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden flex flex-col cursor-pointer active:scale-95 transition-transform" onClick={() => {}}>
              <div className="h-32 bg-gray-100 relative p-4">
                 {cat.image ? (
                   <img src={resolveAssetUrl(cat.image)} className="w-full h-full object-contain drop-shadow-md relative z-10" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold">N/A</div>
                 )}
                 <div className="absolute inset-0 bg-gradient-to-tr from-gray-100 to-transparent"></div>
              </div>
              <div className="p-4 text-center">
                <span className="font-bold text-sm tracking-wide">{cat.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderPlaceholder = (title, icon, message) => {
    return (
      <div className="p-4 h-full flex flex-col">
        <h2 className="text-2xl font-extrabold mb-6 tracking-tight">{title}</h2>
        <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 gap-4 px-6 pb-20">
           {icon}
           <p className="text-sm font-semibold text-gray-500 leading-relaxed">{message}</p>
        </div>
      </div>
    );
  };

  const renderOffersPage = () => renderPlaceholder("Offers", <TagIcon className="w-16 h-16 text-gray-200" />, "No active promotions right now. Check back soon for exclusive deals!");
  const renderFavoritesPage = () => renderPlaceholder("Favorites", <HeartIcon className="w-16 h-16 text-gray-200" />, "Save your favorite dishes here for quick access later!");
  
  const renderCartPage = () => {
    return (
      <div className="p-4 h-full flex flex-col">
        <h2 className="text-2xl font-extrabold mb-6 tracking-tight">Your Cart</h2>
        <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 gap-4 px-6 pb-20">
           <ShoppingBagIcon className="w-16 h-16 text-gray-200" />
           <p className="text-sm font-semibold text-gray-500">Your cart is feeling a bit empty.</p>
           <button 
             className="mt-4 px-8 py-3.5 rounded-full font-bold text-white shadow-lg active:scale-95 transition-transform" 
             style={{ backgroundColor: primaryColor }}
             onClick={() => setActivePage("home")}
           >
             Start Exploring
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
    <div className="relative w-full h-full flex flex-col font-sans select-none bg-[#fdfdfd] text-gray-900 overflow-hidden">
      
      {/* Scrollable Main Content Area */}
      <div className="flex-1 overflow-y-auto scrollbar-hide pb-24">
        {renderActivePage()}
      </div>

      {/* Floating Dock Bottom Navigation */}
      {pages.length > 0 && (
        <div className="absolute bottom-6 left-0 right-0 px-4 z-40 flex justify-center">
          <div className="bg-black text-white px-2 py-2 rounded-full flex items-center justify-between gap-1 shadow-2xl border border-gray-800 w-full max-w-sm">
            {pages.map((p) => {
              // Custom map for this specific dock design
              const navIconMap = {
                home: CompassIcon,
                categories: SearchIcon,
                offers: TagIcon,
                favorites: HeartIcon,
                cart: UserIcon, // Using user icon for profile/cart spot based on reference
              };
              
              const Icon = navIconMap[p.meta?.icon] || CompassIcon;
              const isActive = activePage === p.id;
              
              if (isActive) {
                return (
                  <button 
                    key={p.id}
                    className="flex items-center gap-2 px-5 py-3 rounded-full transition-all duration-300 ease-out"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Icon className="w-5 h-5 text-white" />
                    <span className="text-sm font-bold tracking-wide text-white">{p.meta?.navigationLabel}</span>
                  </button>
                );
              }

              return (
                <button 
                  key={p.id}
                  onClick={() => setActivePage(p.id)}
                  className="flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 ease-out active:scale-90 hover:bg-white/10"
                >
                  <Icon className="w-5 h-5 text-gray-400" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
