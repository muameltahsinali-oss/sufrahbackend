"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import { useTabsCategories } from "../_shared/hooks/useTabsCategories";
import { layoutFromSettings } from "../_shared/layoutFromSettings";
import PublishedHeroRouter from "../_shared/heroes/PublishedHeroRouter";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import CategoryItemsByLayout from "../_shared/parts/CategoryItemsByLayout";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import AboutRestaurantSheet from "../_shared/parts/AboutRestaurantSheet";
import ReviewsSheet from "../_shared/parts/ReviewsSheet";
import SearchSheet from "../_shared/parts/SearchSheet";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";

function asObject(value) {
  return value && typeof value === "object" ? value : {};
}

function asBool(value, fallback) {
  if (typeof value === "boolean") return value;
  const raw = String(value ?? "").toLowerCase().trim();
  if (raw === "true" || raw === "1" || raw === "yes" || raw === "on") return true;
  if (raw === "false" || raw === "0" || raw === "no" || raw === "off") return false;
  return fallback;
}

function shadowClass(level) {
  const k = String(level || "medium").toLowerCase();
  if (k === "soft") return "shadow-[0_8px_20px_rgba(0,0,0,0.2)]";
  if (k === "deep") return "shadow-[0_22px_44px_rgba(0,0,0,0.45)]";
  return "shadow-[0_14px_30px_rgba(0,0,0,0.3)]";
}

function paperClass(texture) {
  const k = String(texture || "subtle").toLowerCase();
  if (k === "off") return "bg-[#f7f2e9]";
  if (k === "warm") return "bg-[radial-gradient(circle_at_20%_15%,#fff8e8_0,#f5ebd8_45%,#efe2ca_100%)]";
  return "bg-[radial-gradient(circle_at_20%_20%,#fffaf0_0,#f6eddd_55%,#f1e5cf_100%)]";
}

function speedClass(speed) {
  const k = String(speed || "smooth").toLowerCase();
  if (k === "snappy") return "duration-300";
  if (k === "slow") return "duration-700";
  return "duration-500";
}

export default function PaperFlipLiteTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const extras = asObject(settings?.extras);
  const pageFlip = asObject(extras.pageFlip);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const [flipPulse, setFlipPulse] = useState(0);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const swipeEnabled = asBool(pageFlip.swipeEnabled, true);
  const flipEnabled = asBool(pageFlip.enabled, true);
  const motionOn = String(settings?.motion || "on").toLowerCase() !== "off";
  const isFlipMode = flipEnabled && motionOn && !reducedMotion && !builderEnabled;

  const enabledSections = useMemo(
    () => (Array.isArray(settings?.sections) ? settings.sections.filter((s) => s && s.enabled !== false) : []),
    [settings?.sections],
  );

  const pageCount = enabledSections.length;
  const categoryPageIndex = useMemo(
    () => enabledSections.findIndex((s) => String(s?.type || "").toLowerCase() === "categories"),
    [enabledSections],
  );

  const ids = (categories || []).map((c) => String(c.id));
  const layoutSig = useMemo(() => layoutFromSettings(settings), [settings]);
  const flat = useFlatItems(categories);
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);
  const { tabsCategories, showTabs } = useTabsCategories(categories, String(settings?.categoryMode || "tabswithall"), "الكل");

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(Boolean(media.matches));
    update();
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }
    media.addListener(update);
    return () => media.removeListener(update);
  }, []);

  useEffect(() => {
    if (pageCount <= 0) return;
    setActivePage((prev) => Math.max(0, Math.min(pageCount - 1, prev)));
  }, [pageCount]);

  function pulseFlip() {
    setFlipPulse((n) => n + 1);
  }

  function goToPage(next) {
    if (pageCount <= 0) return;
    const clamped = Math.max(0, Math.min(pageCount - 1, next));
    setActivePage(clamped);
    if (isFlipMode) pulseFlip();
  }

  function onOpenMenu() {
    if (isFlipMode && categoryPageIndex >= 0) {
      goToPage(categoryPageIndex);
      return;
    }
    const target = document.querySelector("[data-section-type='categories']");
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function onTouchStart(e) {
    if (!isFlipMode || !swipeEnabled) return;
    const t = e.touches?.[0];
    if (!t) return;
    touchStartX.current = t.clientX;
    touchStartY.current = t.clientY;
  }

  function onTouchEnd(e) {
    if (!isFlipMode || !swipeEnabled) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - touchStartX.current;
    const dy = t.clientY - touchStartY.current;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) goToPage(activePage + 1);
    else goToPage(activePage - 1);
  }

  function renderCategoriesSection() {
    return (
      <div className="space-y-4">
        {showTabs ? (
          <CategoryTabs
            categories={tabsCategories}
            activeId={activeId}
            onSelect={(id) => {
              if (String(id) === "__all__") return;
              scrollTo(id);
            }}
            tone="dark"
            className="sticky top-2 z-20"
          />
        ) : null}
        <div className="space-y-6">
          {(categories || []).map((cat) => (
            <section
              key={String(cat.id)}
              ref={(el) => {
                if (el && sectionRefs?.current) sectionRefs.current.set(String(cat.id), el);
              }}
              className="space-y-3"
            >
              <h3 className="font-serif text-base font-semibold tracking-tight text-zinc-900">{cat.name}</h3>
              <CategoryItemsByLayout
                items={cat.items || []}
                categoryName={cat.name}
                settings={settings}
                runtime={runtime}
                showImages={Boolean(settings?.showImages)}
                tone="light"
                effectiveLayout={layoutSig.effectiveLayout}
                cols={layoutSig.cols}
                isHorizontalRails={layoutSig.isHorizontalRails}
                isAppFeed={layoutSig.isAppFeed}
              />
            </section>
          ))}
        </div>
      </div>
    );
  }

  function renderSection(section, idx) {
    const s = section || {};
    const type = String(s.type || "").toLowerCase();

    if (isFlipMode && idx !== activePage) return null;

    let body = null;
    if (type === "hero") {
      body = (
        <PublishedHeroRouter
          menu={menu}
          settings={settings}
          builder={builder}
          builderEnabled={builderEnabled}
          tone="dark"
          templateId="paper-flip-lite"
          onOpenReviews={() => setReviewsOpen(true)}
          onOpenMenu={onOpenMenu}
        />
      );
    } else if (type === "categories") {
      body = renderCategoriesSection();
    } else if (type === "footer") {
      body = <Footer tone="dark" />;
    } else {
      body = renderUniversalSection(s, {
        tone: "dark",
        settings,
        runtime,
        builder,
        builderEnabled,
        categories,
        activeCategoryId: activeId,
        onSelectCategory: scrollTo,
        flatItems: flat,
        bottomNavDisabled: true,
      });
    }
    if (!body) return null;

    return (
      <article
        data-paper-page={String(s.id || idx)}
        className={cn(
          "rounded-[calc(var(--safrah-radius)+8px)] border border-black/10 p-4 sm:p-5",
          paperClass(pageFlip.paperTexture),
          shadowClass(pageFlip.shadow),
          isFlipMode ? "paper-flip-card transition-transform" : null,
          isFlipMode ? speedClass(pageFlip.speed) : null,
        )}
        style={{
          animationName: isFlipMode ? "paperFlipLiteIn" : undefined,
          animationDuration: isFlipMode
            ? String(pageFlip.speed || "smooth").toLowerCase() === "snappy"
              ? "280ms"
              : String(pageFlip.speed || "smooth").toLowerCase() === "slow"
                ? "640ms"
                : "420ms"
            : undefined,
          animationTimingFunction: "cubic-bezier(.22,.61,.36,1)",
        }}
      >
        {body}
      </article>
    );
  }

  const fallbackSections = (
    <>
      <article
        className={cn(
          "rounded-[calc(var(--safrah-radius)+8px)] border border-black/10 p-4 sm:p-5",
          paperClass(pageFlip.paperTexture),
          shadowClass(pageFlip.shadow),
        )}
      >
        <PublishedHeroRouter
          menu={menu}
          settings={settings}
          builder={builder}
          builderEnabled={builderEnabled}
          tone="dark"
          templateId="paper-flip-lite"
          onOpenReviews={() => setReviewsOpen(true)}
          onOpenMenu={onOpenMenu}
        />
      </article>
      <article
        className={cn(
          "rounded-[calc(var(--safrah-radius)+8px)] border border-black/10 p-4 sm:p-5",
          paperClass(pageFlip.paperTexture),
          shadowClass(pageFlip.shadow),
        )}
      >
        {renderCategoriesSection()}
      </article>
      <article
        className={cn(
          "rounded-[calc(var(--safrah-radius)+8px)] border border-black/10 p-4 sm:p-5",
          paperClass(pageFlip.paperTexture),
          shadowClass(pageFlip.shadow),
        )}
      >
        <Footer tone="dark" />
      </article>
    </>
  );

  return (
    <div
      className="relative mx-auto w-full max-w-md space-y-4 bg-zinc-950 px-3 pb-16 pt-3 text-white sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      data-flip-mode={isFlipMode ? "on" : "off"}
      data-flip-key={flipPulse}
    >
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={fallbackSections}
      />

      {isFlipMode && pageCount > 1 ? (
        <div className="sticky bottom-3 z-20 flex items-center justify-between gap-2 rounded-full border border-white/10 bg-zinc-900/90 px-3 py-2 text-xs backdrop-blur">
          <button
            type="button"
            className="rounded-full border border-white/15 px-3 py-1.5 font-medium text-zinc-100 transition hover:bg-white/10 disabled:opacity-40"
            disabled={activePage <= 0}
            onClick={() => goToPage(activePage - 1)}
          >
            السابق
          </button>
          <div className="flex items-center gap-1.5">
            {enabledSections.map((sec, idx) => (
              <button
                key={String(sec.id || idx)}
                type="button"
                aria-label={`Go to page ${idx + 1}`}
                onClick={() => goToPage(idx)}
                className={cn(
                  "h-2.5 w-2.5 rounded-full border border-white/35 transition",
                  idx === activePage ? "bg-amber-300" : "bg-transparent hover:bg-white/30",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            className="rounded-full border border-white/15 px-3 py-1.5 font-medium text-zinc-100 transition hover:bg-white/10 disabled:opacity-40"
            disabled={activePage >= pageCount - 1}
            onClick={() => goToPage(activePage + 1)}
          >
            التالي
          </button>
        </div>
      ) : null}

      <AboutRestaurantSheet
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        menu={menu}
        settings={settings}
        templateId="paper-flip-lite"
      />
      <ReviewsSheet
        open={reviewsOpen}
        onClose={() => setReviewsOpen(false)}
        menu={menu}
        settings={settings}
        templateId="paper-flip-lite"
      />
      <SearchSheet
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        flatItems={flat}
        settings={settings}
        runtime={runtime}
        onSelect={(item) => {
          if (item?.id && runtime?.openItemDetail) runtime.openItemDetail(String(item.id));
        }}
      />

      <style jsx>{`
        @keyframes paperFlipLiteIn {
          0% {
            opacity: 0;
            transform: perspective(980px) rotateY(-11deg) translateX(8px) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: perspective(980px) rotateY(0deg) translateX(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
