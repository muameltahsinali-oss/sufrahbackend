"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import Banner from "../_shared/parts/Banner";
import FeaturedGrid from "../_shared/parts/FeaturedGrid";
import CategoryList from "../_shared/parts/CategoryList";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import TemplateBottomNav from "../_shared/parts/TemplateBottomNav";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";
import { initials } from "../_shared/utils/initials";

/**
 * Fast Food — high-energy hero with badge + combo banner. Compact grid,
 * upper-cased meta tags. Designed for burger / fried / fast-casual.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function FastFoodTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const layout = String(settings?.layout || "grid");
  const layoutMode = String(settings?.layoutMode || "grid").toLowerCase();
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const globalBottomNav =
    settings?.bottomNav && typeof settings.bottomNav === "object" ? settings.bottomNav : {};
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroBadge = String(extras.heroBadge || "Hot now");
  const heroTitle = String(extras.heroTitle || menu?.name || "Fast Bites");
  const heroSubtitle = String(extras.heroSubtitle || "Order fast. Picked fresh.");
  const computedLayout = layoutMode === "appfeed" ? "list" : layout;
  const computedCols = layoutMode === "cardscompact" ? 4 : 3;
  const [activeBottom, setActiveBottom] = useState("home");
  const heroRef = useRef(null);
  const featuredRef = useRef(null);
  const categoriesRef = useRef(null);
  const footerRef = useRef(null);

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);
  const tabsCategories = useMemo(() => {
    if (categoryMode !== "tabswithall") return categories || [];
    return [{ id: "__all__", name: "All", items: [] }, ...(categories || [])];
  }, [categories, categoryMode]);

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

  function renderHero() {
    return (
      <div ref={heroRef} className="relative overflow-hidden rounded-[var(--safrah-radius)] shadow-card">
        <div
          className="relative px-5 py-7 text-white sm:px-7 sm:py-10"
          style={{
            background:
              "linear-gradient(120deg, var(--safrah-primary) 0%, var(--safrah-accent, #facc15) 110%)",
          }}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-black/25 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-white" />
              <EditableText
                enabled={builderEnabled}
                value={heroBadge}
                className="text-[11px] font-bold uppercase tracking-wider text-white"
                onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroBadge: String(v || "") } })}
                as="span"
              />
            </span>
          </div>
          <EditableText
            enabled={builderEnabled}
            value={heroTitle}
            className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl"
            as="h1"
            onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroTitle: String(v || "") } })}
          />
          <EditableText
            enabled={builderEnabled}
            value={heroSubtitle}
            className="mt-1 max-w-md text-sm text-white/90"
            as="p"
            onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroSubtitle: String(v || "") } })}
          />
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase text-white backdrop-blur">
            <span className="h-6 w-6 grid place-items-center rounded-full bg-white text-zinc-900">{initials(menu?.name)}</span>
            {menu?.name || "Fast Bites"}
          </div>
        </div>
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return renderHero();
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="gradient" defaultTitle="Combo deals" />;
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
            defaultTitle="Top picks"
          />
        </div>
      );
    }
    if (s.type === "categories") {
      return (
        <div ref={categoriesRef}>
          {categoryMode !== "allonly" ? (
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
    });
  }

  return (
    <div className={cn("mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6 lg:px-8")} style={{ fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif" }}>
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
            <CategoryList categories={categories} settings={settings} runtime={runtime} tone="light" variant="card" layout={computedLayout} showImages={showImages} cols={computedCols} />
            <div ref={footerRef}><Footer tone="light" /></div>
          </>
        }
      />
      {globalBottomNav?.enabled ? (
        <TemplateBottomNav
          props={globalBottomNav}
          sectionId="globalBottomNav"
          builder={builder}
          builderEnabled={builderEnabled}
          activeKey={activeBottom}
          onNavigate={handleBottomNav}
          className="fixed inset-x-0 bottom-4 z-30 mx-auto w-full max-w-md px-3 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5"
        />
      ) : null}
    </div>
  );
}
