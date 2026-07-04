"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import { formatPrice } from "../_shared/utils/formatPrice";
import { useHydrationSafeLocale } from "../../lib/hooks/useHydrationSafeLocale";
import { useLocaleStore } from "../../store/localeStore";
import { useToastStore } from "../../components/ui/toastStore";
import { isItemAvailable } from "../../lib/menu/itemAvailability";
import { hasItemCustomization } from "../_shared/utils/hasItemCustomization";

function buildSlides(menu, categories, settings) {
  const slides = [];
  const cover = resolveAssetUrl(settings?.cover);
  const logo = resolveAssetUrl(settings?.logo);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};

  slides.push({
    id: "intro",
    type: "intro",
    title: String(menu?.name || ""),
    subtitle: String(extras.heroTagline || extras.heroSubtitle || ""),
    image: cover || logo,
    logo,
  });

  for (const cat of categories || []) {
    const items = Array.isArray(cat.items) ? cat.items : [];
    if (!items.length) continue;

    slides.push({
      id: `cat-${cat.id}`,
      type: "category",
      title: String(cat.name || ""),
      subtitle: `${items.length}`,
      image: resolveAssetUrl(cat.image) || cover,
    });

    for (const item of items.slice(0, 8)) {
      slides.push({
        id: `item-${item.id}`,
        type: "item",
        item,
        categoryName: String(cat.name || ""),
        image: resolveAssetUrl(item.image) || resolveAssetUrl(cat.image) || cover,
      });
    }
  }

  return slides.length > 1 ? slides : slides;
}

function StoryProgress({ total, active, segments }) {
  if (total <= 1) return null;
  return (
    <div className="flex gap-1 px-3 pt-3">
      {Array.from({ length: Math.min(total, segments) }).map((_, idx) => (
        <div key={idx} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/25">
          <div
            className={cn(
              "h-full rounded-full bg-white transition-all duration-300",
              idx < active ? "w-full" : idx === active ? "w-1/2" : "w-0",
            )}
          />
        </div>
      ))}
    </div>
  );
}

export default function SocialStoryTemplate({ menu, categories, settings, runtime, builder }) {
  const { t } = useI18n();
  const storeLocale = useLocaleStore((s) => s.locale);
  const locale = useHydrationSafeLocale(storeLocale);
  const pushToast = useToastStore((s) => s.push);
  const builderEnabled = Boolean(builder?.enabled);
  const orderingEnabled = Boolean(runtime?.orderingEnabled);

  const slides = useMemo(() => buildSlides(menu, categories, settings), [menu, categories, settings]);
  const [index, setIndex] = useState(0);
  const touchStart = useRef({ x: 0, y: 0 });
  const activeSlide = slides[index] || slides[0];

  const goNext = useCallback(() => {
    setIndex((prev) => Math.min(prev + 1, slides.length - 1));
  }, [slides.length]);

  const goPrev = useCallback(() => {
    setIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  useEffect(() => {
    if (index >= slides.length) setIndex(Math.max(0, slides.length - 1));
  }, [index, slides.length]);

  function handleTap(e) {
    if (builderEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width * 0.35) goPrev();
    else goNext();
  }

  function handleTouchStart(e) {
    const touch = e.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(e) {
    if (builderEnabled) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 40) {
      if (dy < 0) goNext();
      else goPrev();
      return;
    }
    if (Math.abs(dx) > 40) {
      if (dx < 0) goNext();
      else goPrev();
    }
  }

  function handleAddItem(item) {
    if (!item || !orderingEnabled) return;
    if (!isItemAvailable(item)) return;
    if (hasItemCustomization(item)) {
      runtime?.openItemDetail?.(String(item.id));
      return;
    }
    const ok = runtime?.addToCart?.(String(item.id));
    if (ok) {
      pushToast({
        title: t("menu.mall.addedToCart"),
        message: String(item?.name || ""),
        variant: "success",
      });
    }
  }

  const segmentCount = Math.min(slides.length, 12);

  return (
    <div
      className={cn(
        "relative flex h-full min-h-[100dvh] w-full flex-col overflow-hidden bg-black text-white",
        builderEnabled && "min-h-[720px] rounded-[var(--safrah-radius)]",
      )}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <StoryProgress total={slides.length} active={index} segments={segmentCount} />

      <button
        type="button"
        className="relative flex flex-1 flex-col overflow-hidden text-start"
        onClick={handleTap}
        aria-label={activeSlide?.title || "story slide"}
      >
        {activeSlide?.image ? (
          <img
            src={activeSlide.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-violet-900 via-zinc-900 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/20" />

        <div className="relative z-10 mt-auto p-5 pb-8">
          {activeSlide?.type === "intro" && activeSlide.logo ? (
            <img
              src={activeSlide.logo}
              alt=""
              className="mb-3 h-14 w-14 rounded-2xl border border-white/20 object-cover"
            />
          ) : null}

          {activeSlide?.type === "category" ? (
            <span className="mb-2 inline-block rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/80">
              {t("cat.title")}
            </span>
          ) : null}

          {activeSlide?.type === "item" ? (
            <span className="mb-2 inline-block rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold text-white/75">
              {activeSlide.categoryName}
            </span>
          ) : null}

          <h2 className="text-2xl font-bold leading-tight tracking-tight">
            {activeSlide?.type === "item"
              ? String(activeSlide.item?.name || "")
              : String(activeSlide?.title || "")}
          </h2>

          {activeSlide?.subtitle ? (
            <p className="mt-2 max-w-[90%] text-sm leading-relaxed text-white/75">
              {activeSlide.type === "item"
                ? String(activeSlide.item?.description || "").slice(0, 120)
                : activeSlide.subtitle}
            </p>
          ) : null}

          {activeSlide?.type === "item" ? (
            <div className="mt-4 flex items-center gap-3">
              <span className="text-lg font-bold tabular-nums">
                {formatPrice(activeSlide.item?.price, settings, locale)}
              </span>
              {orderingEnabled && isItemAvailable(activeSlide.item) ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddItem(activeSlide.item);
                  }}
                  className="rounded-full bg-white px-4 py-2 text-xs font-bold text-zinc-900"
                >
                  {hasItemCustomization(activeSlide.item) ? t("menu.mall.customize") : t("menu.mall.add")}
                </button>
              ) : null}
            </div>
          ) : activeSlide?.type === "intro" ? (
            <p className="mt-3 text-xs text-white/55">
              {t("tmpl.story.swipeHint")}
            </p>
          ) : null}
        </div>
      </button>

      {orderingEnabled && Number(runtime?.cartCount || 0) > 0 ? (
        <button
          type="button"
          onClick={() => runtime?.setCheckoutOpen?.(true)}
          className="absolute bottom-4 end-4 z-20 flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-zinc-900 shadow-lg"
        >
          <span>{t("menu.nav.cart")}</span>
          <span className="rounded-full bg-zinc-900 px-1.5 py-0.5 text-[10px] text-white">
            {runtime.cartCount}
          </span>
        </button>
      ) : null}
    </div>
  );
}
