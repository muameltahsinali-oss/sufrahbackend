import React, { useState, useEffect, useMemo, useRef } from "react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";

export default function SocialStoryTemplate({ menu, categories, settings, runtime }) {
  const primaryColor = settings.primaryColor || "#000000";

  // Flatten items into stories
  const stories = useMemo(() => {
    const list = [];
    if (categories && categories.length > 0) {
      categories.forEach((cat) => {
        if (cat.items && cat.items.length > 0) {
          cat.items.forEach((item) => {
            if (item.available !== false) {
              list.push({ category: cat, item });
            }
          });
        }
      });
    }
    return list;
  }, [categories]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const duration = 5000; // 5 seconds per story
  const tickRate = 50;

  useEffect(() => {
    if (stories.length === 0) return;

    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (tickRate / duration) * 100;
        if (next >= 100) {
          setActiveIndex((idx) => (idx + 1 < stories.length ? idx + 1 : 0));
          return 0;
        }
        return next;
      });
    }, tickRate);

    return () => clearInterval(interval);
  }, [activeIndex, stories.length]);

  if (stories.length === 0) {
    return (
      <div className="flex items-center justify-center w-full h-full p-6 text-center text-white/50">
        No items to display
      </div>
    );
  }

  const handlePrev = () => {
    setActiveIndex((idx) => Math.max(0, idx - 1));
    setProgress(0);
  };

  const handleNext = () => {
    setActiveIndex((idx) => Math.min(stories.length - 1, idx + 1));
    setProgress(0);
  };

  const activeStory = stories[activeIndex];
  const { item, category } = activeStory;
  const imageUrl = item.image ? resolveAssetUrl(item.image) : null;

  return (
    <div className="relative w-full h-full flex flex-col font-sans select-none overflow-hidden">
      {/* Background */}
      {imageUrl ? (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${imageUrl})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90"></div>
        </div>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${primaryColor} 0%, #111 100%)`,
          }}
        >
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
      )}

      {/* Progress Bars */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 pt-safe flex gap-1.5">
        {stories.map((s, i) => (
          <div key={i} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all ease-linear"
              style={{
                width: i === activeIndex ? `${progress}%` : i < activeIndex ? "100%" : "0%",
                transitionDuration: i === activeIndex ? `${tickRate}ms` : "0ms",
              }}
            ></div>
          </div>
        ))}
      </div>

      {/* Top Header */}
      <div className="absolute top-10 left-0 right-0 z-20 px-4 flex items-center justify-between drop-shadow-md">
        <div className="flex items-center gap-3">
          {menu?.logo ? (
            <img src={resolveAssetUrl(menu.logo)} alt="Logo" className="w-10 h-10 rounded-full object-cover border-2 border-white/20" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-white backdrop-blur-sm border-2 border-white/20">
              {menu?.name?.[0]?.toUpperCase() || "M"}
            </div>
          )}
          <div>
            <h2 className="text-white font-bold text-sm tracking-wide leading-tight">{menu?.name || "Menu"}</h2>
            <p className="text-white/80 text-xs font-medium uppercase tracking-wider">{category.name}</p>
          </div>
        </div>
      </div>

      {/* Tap Zones */}
      <div className="absolute inset-0 z-10 flex">
        <div className="w-1/3 h-full cursor-pointer" onClick={handlePrev}></div>
        <div className="w-2/3 h-full cursor-pointer" onClick={handleNext}></div>
      </div>

      {/* Bottom Content Area */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-6 pt-12 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white mb-2 tracking-tight drop-shadow-lg leading-tight">
            {item.name}
          </h1>
          {item.description && (
            <p className="text-white/80 text-sm line-clamp-2 leading-relaxed drop-shadow-md mb-3">
              {item.description}
            </p>
          )}
          <div className="text-2xl font-bold text-white drop-shadow-lg flex items-center">
             {formatPrice(item.price, settings, "en")}
          </div>
        </div>

        {/* Action Button */}
        {runtime?.orderingEnabled !== false && (
          <button
            className="w-full relative z-30 overflow-hidden group py-4 px-6 rounded-2xl flex items-center justify-between font-bold text-lg transition-transform active:scale-95"
            style={{ backgroundColor: primaryColor }}
            onClick={(e) => {
              e.stopPropagation();
              runtime?.addToCart?.(item.id);
            }}
          >
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <span className="text-white relative z-10 tracking-wide">Add to Order</span>
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center relative z-10 group-hover:translate-x-1 transition-transform">
              <svg className="w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </div>
          </button>
        )}
      </div>
    </div>
  );
}
