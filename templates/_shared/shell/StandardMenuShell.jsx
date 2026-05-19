"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "../../../components/ui/cn";
import { useFlatItems } from "../hooks/useFlatItems";
import { useScrollSpy } from "../hooks/useScrollSpy";
import { useTabsCategories } from "../hooks/useTabsCategories";
import { layoutFromSettings } from "../layoutFromSettings";
import PublishedHeroRouter from "../heroes/PublishedHeroRouter";
import CategoryTabs from "../parts/CategoryTabs";
import CategoryItemsByLayout from "../parts/CategoryItemsByLayout";
import Footer from "../parts/Footer";
import SectionsPipe from "../parts/SectionsPipe";
import TemplateBottomNav from "../parts/TemplateBottomNav";
import AboutRestaurantSheet from "../parts/AboutRestaurantSheet";
import ReviewsSheet from "../parts/ReviewsSheet";
import { renderUniversalSection } from "../parts/renderUniversalSection";

const DEFAULT_BOTTOM_ITEMS = [
  { id: "menu", label: "القائمة", target: "categories", icon: "menu", enabled: true },
  { id: "about", label: "عن المطعم", target: "about", icon: "info", enabled: true },
  { id: "reviews", label: "التقييمات", target: "reviews", icon: "star", enabled: true },
  { id: "cart", label: "السلة", target: "cart", icon: "cart", enabled: true },
];

export default function StandardMenuShell({
  templateId,
  tone = "light",
  menu,
  categories,
  settings,
  runtime,
  builder,
  renderExtraSection,
}) {
  const templateKey = String(templateId || "").toLowerCase();
  const isDishEditorial = templateKey === "dish-editorial";
  const builderEnabled = Boolean(builder?.enabled);
  const showImages = Boolean(settings?.showImages);
  const categoryMode = String(settings?.categoryMode || "tabswithall").toLowerCase();
  const bottomNavCfg =
    settings?.bottomNav && typeof settings.bottomNav === "object" ? settings.bottomNav : {};
  const layoutSig = useMemo(() => layoutFromSettings(settings), [settings]);
  const flat = useFlatItems(categories);
  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);
  const { tabsCategories, showTabs } = useTabsCategories(categories, categoryMode, "الكل");
  const categoryItemVariant = isDishEditorial ? "editorial" : undefined;
  const categoryTitleClass = isDishEditorial
    ? cn("text-base font-semibold tracking-tight", tone === "dark" ? "font-serif text-white" : "font-serif text-zinc-900")
    : cn("text-base font-semibold", tone === "dark" ? "text-white" : "text-zinc-900");

  const [activeBottom, setActiveBottom] = useState("menu");
  const [aboutOpen, setAboutOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const homeRef = useRef(null);
  const categoriesRef = useRef(null);
  const footerRef = useRef(null);

  function smoothTo(ref, fallback = homeRef) {
    const target = ref?.current || fallback?.current || null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleBottomNav({ key, target }) {
    const t = String(target || key || "").toLowerCase();
    if (t === "menu" || t === "categories") smoothTo(categoriesRef, homeRef);
    else if (t === "about") setAboutOpen(true);
    else if (t === "reviews") setReviewsOpen(true);
    else if (t === "cart") {
      if (runtime?.orderingEnabled && runtime?.setCheckoutOpen) runtime.setCheckoutOpen(true);
      else smoothTo(categoriesRef, homeRef);
    } else smoothTo(homeRef);
    setActiveBottom(String(key || target || "menu"));
  }

  function renderCategoriesSection() {
    return (
      <div ref={categoriesRef} className="space-y-4">
        {showTabs ? (
          <CategoryTabs
            categories={tabsCategories}
            activeId={activeId}
            onSelect={(id) => {
              if (String(id) === "__all__") {
                smoothTo(categoriesRef, homeRef);
                return;
              }
              scrollTo(id);
            }}
            tone={tone}
            variant={isDishEditorial ? "editorial" : "default"}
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
              <h3 className={categoryTitleClass}>
                {cat.name}
              </h3>
              <CategoryItemsByLayout
                items={cat.items || []}
                categoryName={cat.name}
                settings={settings}
                runtime={runtime}
                showImages={showImages}
                tone={tone}
                itemVariant={categoryItemVariant}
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

  function renderSection(section) {
    const s = section || {};
    if (s.type === "hero") {
      return (
        <div ref={homeRef}>
          <PublishedHeroRouter
            menu={menu}
            settings={settings}
            builder={builder}
            builderEnabled={builderEnabled}
            tone={tone}
            templateId={templateId}
            onOpenReviews={() => setReviewsOpen(true)}
            onOpenMenu={() => smoothTo(categoriesRef, homeRef)}
          />
        </div>
      );
    }
    if (s.type === "categories") return renderCategoriesSection();
    if (s.type === "footer") {
      return (
        <div ref={footerRef}>
          <Footer tone={tone} />
        </div>
      );
    }
    if (typeof renderExtraSection === "function") {
      const custom = renderExtraSection(s);
      if (custom) return custom;
    }
    return renderUniversalSection(s, {
      tone,
      settings,
      runtime,
      builder,
      builderEnabled,
      categories,
      activeCategoryId: activeId,
      onSelectCategory: scrollTo,
      flatItems: flat,
      bottomNavActiveKey: activeBottom,
      onBottomNavNavigate: handleBottomNav,
      bottomNavDisabled: true,
    });
  }

  const fallbackSections = (
    <>
      <div ref={homeRef}>
        <PublishedHeroRouter
          menu={menu}
          settings={settings}
          builder={builder}
          builderEnabled={builderEnabled}
          tone={tone}
          templateId={templateId}
          onOpenReviews={() => setReviewsOpen(true)}
          onOpenMenu={() => smoothTo(categoriesRef, homeRef)}
        />
      </div>
      {renderCategoriesSection()}
      <div ref={footerRef}>
        <Footer tone={tone} />
      </div>
    </>
  );

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-md px-3 pb-32 pt-3 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5",
        tone === "dark" ? "bg-zinc-950 text-white" : "bg-white text-zinc-900",
      )}
    >
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={fallbackSections}
      />

      {bottomNavCfg.enabled !== false ? (
        <TemplateBottomNav
          props={{
            style: bottomNavCfg.style || "floating",
            items:
              Array.isArray(bottomNavCfg.items) && bottomNavCfg.items.length > 0
                ? bottomNavCfg.items
                : DEFAULT_BOTTOM_ITEMS,
          }}
          activeKey={activeBottom}
          onNavigate={handleBottomNav}
          cartCount={Number(runtime?.cartCount || 0)}
          tone={tone}
          contained={builderEnabled}
        />
      ) : null}

      <AboutRestaurantSheet
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        menu={menu}
        settings={settings}
        templateId={templateId}
      />
      <ReviewsSheet
        open={reviewsOpen}
        onClose={() => setReviewsOpen(false)}
        menu={menu}
        settings={settings}
        templateId={templateId}
      />
    </div>
  );
}
