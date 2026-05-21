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

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function CinematicHero({ menu, extras, onOpenMenu, onOpenReviews }) {
  const cover = String(extras?.coverImage || extras?.heroImage || menu?.settings?.cover || "").trim();
  const logo = String(menu?.settings?.logo || "").trim();
  const badge = String(extras?.heroBadge || "Noir Brew");
  const title = String(extras?.heroTitle || "A Cinematic Coffee Story");
  const subtitle = String(extras?.heroSubtitle || "From bean to cup · slow-crafted moments");
  const cta = String(extras?.heroCtaLabel || "Open menu");
  const titleColor = String(extras?.heroTitleColor || "#fef3c7");
  const subtitleColor = String(extras?.heroSubtitleColor || "#fde68a");
  const badgeColor = String(extras?.heroBadgeColor || "#fcd34d");
  const intensity = clamp(Number(extras?.pageFlip?.intensity || 1), 0.7, 1.35);
  const overlayOpacity = clamp(0.36 + (intensity - 1) * 0.2, 0.24, 0.48);

  return (
    <section className="relative overflow-hidden rounded-[calc(var(--safrah-radius)+10px)] border border-white/10 bg-zinc-950 px-4 py-6 sm:px-5">
      <div
        className="pointer-events-none absolute inset-0"
        style={
          cover
            ? {
                backgroundImage: `url("${cover}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                opacity: 0.22,
              }
            : undefined
        }
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 20% 18%, rgba(252,211,77,0.20) 0, rgba(17,17,17,0.72) 48%, rgba(10,10,10,0.92) 100%)",
          opacity: overlayOpacity,
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(175deg,rgba(255,255,255,0.02),transparent_35%,rgba(0,0,0,0.3))]" />

      <div className="relative z-10 space-y-4">
        {logo ? (
          <div className="inline-flex rounded-xl border border-white/20 bg-black/35 p-2 backdrop-blur-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt={menu?.name || "logo"} className="h-8 w-auto object-contain" />
          </div>
        ) : null}

        <div className="inline-flex rounded-full border border-amber-200/30 bg-black/35 px-2.5 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-sm">
          <span style={{ color: badgeColor }}>{badge}</span>
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl" style={{ color: titleColor }}>
            {title}
          </h1>
          <p className="max-w-[32ch] text-sm leading-relaxed sm:text-base" style={{ color: subtitleColor }}>
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onOpenMenu}
            className="rounded-full bg-amber-300 px-4 py-2 text-xs font-semibold text-zinc-900 transition hover:bg-amber-200"
          >
            {cta}
          </button>
          <button
            type="button"
            onClick={onOpenReviews}
            className="rounded-full border border-white/20 bg-black/25 px-4 py-2 text-xs font-medium text-zinc-100 backdrop-blur-sm transition hover:bg-black/40"
          >
            Reviews
          </button>
        </div>
      </div>
    </section>
  );
}

export default function PaperFlipLiteTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const extras = asObject(settings?.extras);
  const pageFlip = asObject(extras.pageFlip);
  const paper = asObject(extras.paper);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [activePage, setActivePage] = useState(0);
  const [pageFloat, setPageFloat] = useState(0);
  const [flipPulse, setFlipPulse] = useState(0);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const stageRef = useRef(null);
  const swipeEnabled = asBool(pageFlip.swipeEnabled, true);
  const flipEnabled = asBool(pageFlip.enabled, true);
  const motionOn = String(settings?.motion || "on").toLowerCase() !== "off";
  const mode = String(pageFlip.mode || "section").toLowerCase();
  const isFlipMode = flipEnabled && motionOn && !reducedMotion && !builderEnabled;
  const isCinematicMode = isFlipMode && mode === "scroll-cinematic";
  const flipIntensity = clamp(Number(pageFlip.intensity || 1), 0.7, 1.35);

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
    setPageFloat((prev) => Math.max(0, Math.min(pageCount - 1, prev)));
  }, [pageCount]);

  useEffect(() => {
    if (!isCinematicMode || pageCount <= 1) return undefined;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const node = stageRef.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const total = Math.max(1, node.offsetHeight - window.innerHeight);
        const passed = clamp(-rect.top, 0, total);
        const ratio = clamp(passed / total, 0, 1);
        const nextFloat = ratio * (pageCount - 1);
        setPageFloat(nextFloat);
        setActivePage(Math.round(nextFloat));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isCinematicMode, pageCount]);

  function pulseFlip() {
    setFlipPulse((n) => n + 1);
  }

  function goToPage(next) {
    if (pageCount <= 0) return;
    const clamped = Math.max(0, Math.min(pageCount - 1, next));
    if (isCinematicMode && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const topAbs = window.scrollY + rect.top;
      const total = Math.max(1, stageRef.current.offsetHeight - window.innerHeight);
      const target = topAbs + (pageCount > 1 ? (clamped / (pageCount - 1)) * total : 0);
      window.scrollTo({ top: target, behavior: "smooth" });
    }
    setActivePage(clamped);
    if (!isCinematicMode && isFlipMode) pulseFlip();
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

    if (!isCinematicMode && isFlipMode && idx !== activePage) return null;

    let body = null;
    if (type === "hero") {
      body = (
        <CinematicHero
          menu={menu}
          extras={extras}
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

    const dist = idx - (isCinematicMode ? pageFloat : activePage);
    const absDist = Math.abs(dist);
    const depth = clamp(1 - absDist * 0.24 * flipIntensity, 0.74, 1);
    const opacity = clamp(1 - absDist * 0.82, 0, 1);
    const translateX = dist * 34 * flipIntensity;
    const rotateY = clamp(-dist * 16 * flipIntensity, -26, 26);
    const cinematicStyle = isCinematicMode
      ? {
          transform: `perspective(1300px) rotateY(${rotateY}deg) translateX(${translateX}px) scale(${depth})`,
          opacity,
          zIndex: String(100 - Math.round(absDist * 10)),
          filter: absDist > 0.85 ? "blur(1.1px)" : "none",
          pointerEvents: absDist <= 0.65 ? "auto" : "none",
          transitionDuration: "220ms",
        }
      : {};

    return (
      <article
        data-paper-page={String(s.id || idx)}
        className={cn(
          "rounded-[calc(var(--safrah-radius)+8px)] border border-black/10 p-4 sm:p-5",
          isCinematicMode ? "absolute inset-0 origin-left will-change-transform transition-[transform,opacity,filter]" : null,
          paperClass(pageFlip.paperTexture),
          shadowClass(pageFlip.shadow),
          isFlipMode ? "paper-flip-card transition-transform" : null,
          isFlipMode ? speedClass(pageFlip.speed) : null,
        )}
        style={{
          ...cinematicStyle,
          padding: `${clamp(Number(paper.pagePadding || 16), 10, 26)}px`,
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
        {Number(paper.grain || 0.45) > 0 ? (
          <div
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              opacity: clamp(Number(paper.grain || 0.45), 0, 1) * 0.14,
              backgroundImage:
                "radial-gradient(rgba(0,0,0,0.25) 0.65px, transparent 0.75px), radial-gradient(rgba(255,255,255,0.35) 0.5px, transparent 0.65px)",
              backgroundSize: "3px 3px, 5px 5px",
            }}
          />
        ) : null}
        {Number(paper.edgeDarkness || 0.28) > 0 ? (
          <div
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              boxShadow: `inset 0 0 0 1px rgba(0,0,0,0.05), inset 0 0 28px rgba(0,0,0,${clamp(Number(paper.edgeDarkness || 0.28), 0, 0.75)})`,
            }}
          />
        ) : null}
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
        <CinematicHero
          menu={menu}
          extras={extras}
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
      {isCinematicMode ? (
        <div
          ref={stageRef}
          className="relative"
          style={{ height: `${Math.max(1, pageCount) * 74}vh`, minHeight: "74vh" }}
        >
          <div className="sticky top-3 h-[74vh] overflow-hidden rounded-[calc(var(--safrah-radius)+14px)] border border-white/10 bg-zinc-950/70 p-2 backdrop-blur-sm">
            {enabledSections.length > 0 ? enabledSections.map((sec, idx) => renderSection(sec, idx)) : fallbackSections}
          </div>
        </div>
      ) : (
        <SectionsPipe
          sections={settings?.sections}
          renderSection={renderSection}
          builder={builder}
          fallback={fallbackSections}
        />
      )}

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
