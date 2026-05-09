"use client";

import { useRef, useState } from "react";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import Hero from "../_shared/parts/Hero";
import Banner from "../_shared/parts/Banner";
import FeaturedGrid from "../_shared/parts/FeaturedGrid";
import CategoryList from "../_shared/parts/CategoryList";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import TemplateBottomNav from "../_shared/parts/TemplateBottomNav";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";
import { layoutFromSettings } from "../_shared/layoutFromSettings";
import { useTabsCategories } from "../_shared/hooks/useTabsCategories";

/** @param {import('../_shared/propsContract').TemplateProps} props */
export default function UniversalTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const { effectiveLayout: computedLayout, cols: computedCols, isHorizontalRails } = layoutFromSettings(settings);
  const globalBottomNav =
    settings?.bottomNav && typeof settings.bottomNav === "object" ? settings.bottomNav : {};
  const [activeBottom, setActiveBottom] = useState("home");
  const heroRef = useRef(null);
  const featuredRef = useRef(null);
  const categoriesRef = useRef(null);
  const footerRef = useRef(null);

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);
  const { tabsCategories, showTabs } = useTabsCategories(categories, categoryMode);

  function smoothTo(ref, fallback = heroRef) {
    const target = ref?.current || fallback?.current || null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleBottomNav({ key, target }) {
    const t = String(target || "").toLowerCase();
    if (t === "hero" || t === "home") smoothTo(heroRef);
    if (t === "featureditems" || t === "popular") smoothTo(featuredRef, heroRef);
    if (t === "categories" || t === "menu") smoothTo(categoriesRef, featuredRef);
    if (t === "footer" || t === "account") smoothTo(footerRef, categoriesRef);
    setActiveBottom(String(key || "home"));
  }

  function renderSection(s) {
    if (s.type === "hero") {
      return (
        <div ref={heroRef}>
          <Hero
            menu={menu}
            settings={settings}
            variant="cover"
            tone="light"
            badge="القائمة"
            builder={builder}
            builderEnabled={builderEnabled}
          />
        </div>
      );
    }
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" />;
    }
    if (String(s.type).toLowerCase() === "featureditems") {
      return (
        <div ref={featuredRef}>
          <FeaturedGrid
            props={s.props}
            sectionId={s.id}
            flatItems={flat}
            settings={settings}
            runtime={runtime}
            builder={builder}
            builderEnabled={builderEnabled}
            tone="light"
            variant="card"
            cols={computedCols}
            showImages={showImages}
          />
        </div>
      );
    }
    if (s.type === "categories") {
      return (
        <div ref={categoriesRef}>
          {showTabs ? (
            <CategoryTabs
              categories={tabsCategories}
              activeId={activeId}
              onSelect={(id) => {
                if (String(id) === "__all__") {
                  smoothTo(categoriesRef, heroRef);
                  return;
                }
                scrollTo(id);
              }}
              tone="light"
              className="mt-5"
            />
          ) : null}
          <CategoryList
            categories={categories}
            settings={settings}
            runtime={runtime}
            sectionRefs={sectionRefs}
            tone="light"
            variant="card"
            layout={computedLayout}
            showImages={showImages}
            cols={computedCols}
            railMode={isHorizontalRails}
            nestedMode={categoryMode === "nested"}
          />
        </div>
      );
    }
    if (s.type === "footer") return <div ref={footerRef}><Footer tone="light" /></div>;
    return renderUniversalSection(s, {
      tone: "light",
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

  return (
    <div className="relative mx-auto max-w-5xl px-4 pb-24 pt-8 sm:px-6 lg:px-8">
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            <Hero menu={menu} settings={settings} variant="cover" tone="light" badge="القائمة" />
            <CategoryList
              categories={categories}
              settings={settings}
              runtime={runtime}
              tone="light"
              variant="card"
              layout={computedLayout}
              showImages={showImages}
              cols={computedCols}
              railMode={isHorizontalRails}
              nestedMode={categoryMode === "nested"}
            />
            <div ref={footerRef}><Footer tone="light" /></div>
          </>
        }
      />
      {globalBottomNav?.enabled ? (
        <TemplateBottomNav
          props={globalBottomNav}
          activeKey={activeBottom}
          onNavigate={handleBottomNav}
          cartCount={Number(runtime?.cartCount || 0)}
          tone="light"
          contained={builderEnabled}
        />
      ) : null}
    </div>
  );
}
