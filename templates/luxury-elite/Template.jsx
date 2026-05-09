"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import { layoutFromSettings } from "../_shared/layoutFromSettings";
import { useTabsCategories } from "../_shared/hooks/useTabsCategories";
import Hero from "../_shared/parts/Hero";
import Banner from "../_shared/parts/Banner";
import FeaturedGrid from "../_shared/parts/FeaturedGrid";
import CategoryList from "../_shared/parts/CategoryList";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import TemplateBottomNav from "../_shared/parts/TemplateBottomNav";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";

/**
 * Luxury Elite — premium dark surface with champagne/gold accents, split hero,
 * spacious cards, refined animations.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function LuxuryEliteTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const bottomNavCfg =
    settings?.bottomNav && typeof settings.bottomNav === "object" ? settings.bottomNav : {};
  const heroSubtitle = String(extras.heroSubtitle || "Curated by our chef · Redefining elegance");
  const heroBadge = String(extras.heroBadge || "Maison");
  const layoutSig = useMemo(() => layoutFromSettings(settings), [settings]);
  const { tabsCategories, showTabs } = useTabsCategories(categories, categoryMode);
  const [activeBottom, setActiveBottom] = useState("home");
  const categoriesWrapRef = useRef(null);
  const homeRef = useRef(null);
  const footerRef = useRef(null);

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);

  function smoothTo(ref, fallback = homeRef) {
    const target = ref?.current || fallback?.current || null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleBottomNav(event) {
    const key = typeof event === "string" ? event : String(event?.key || "");
    const target = typeof event === "string" ? event : String(event?.target || key);
    const t = target.toLowerCase();
    if (t === "home") smoothTo(homeRef);
    if (t === "menu") smoothTo(categoriesWrapRef, homeRef);
    if (t === "cart") {
      if (runtime?.orderingEnabled && runtime?.setCheckoutOpen) runtime.setCheckoutOpen(true);
      else smoothTo(categoriesWrapRef, homeRef);
    }
    if (t === "footer" || t === "more" || t === "account") smoothTo(footerRef, categoriesWrapRef);
    setActiveBottom(key || target);
  }

  function renderSection(s) {
    if (s.type === "hero") {
      return (
        <div ref={homeRef}>
          <Hero
            menu={menu}
            settings={settings}
            variant="split"
            tone="dark"
            badge={heroBadge}
            subtitle={heroSubtitle}
            builder={builder}
            builderEnabled={builderEnabled}
          />
        </div>
      );
    }
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="dark" variant="soft" defaultTitle="Special tasting" />;
    }
    if (String(s.type).toLowerCase() === "featureditems") {
      return (
        <FeaturedGrid
          props={s.props}
          sectionId={s.id}
          flatItems={flat}
          settings={settings}
          runtime={runtime}
          builder={builder}
          builderEnabled={builderEnabled}
          tone="dark"
          variant="card"
          cols={layoutSig.cols}
          showImages={showImages}
          defaultTitle="Signature dishes"
        />
      );
    }
    if (s.type === "categories") {
      return (
        <div ref={categoriesWrapRef}>
          {showTabs ? (
            <CategoryTabs
              categories={tabsCategories}
              activeId={activeId}
              onSelect={(id) => {
                if (String(id) === "__all__") {
                  categoriesWrapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  return;
                }
                scrollTo(id);
              }}
              tone="dark"
              className="mt-6"
            />
          ) : null}
          <CategoryList
            categories={categories}
            settings={settings}
            runtime={runtime}
            sectionRefs={sectionRefs}
            tone="dark"
            variant="card"
            layout={layoutSig.effectiveLayout}
            showImages={showImages}
            cols={layoutSig.cols}
            railMode={layoutSig.isHorizontalRails}
            nestedMode={categoryMode === "nested"}
          />
        </div>
      );
    }
    if (s.type === "footer") return <div ref={footerRef}><Footer tone="dark" note="An experience worth savoring" /></div>;
    return renderUniversalSection(s, { tone: "dark", settings, runtime, builder, builderEnabled, bottomNavDisabled: true });
  }

  return (
    <div
      className={cn("relative min-h-[600px] px-4 pb-28 pt-10 sm:px-6 lg:px-8")}
      style={{
        background:
          "radial-gradient(ellipse at top, rgba(212, 175, 55, 0.10), transparent 50%), linear-gradient(180deg, #0a0a0a 0%, #111111 100%)",
        letterSpacing: "-0.005em",
      }}
    >
      <div className="mx-auto max-w-5xl">
        <SectionsPipe
          sections={settings?.sections}
          renderSection={renderSection}
          builder={builder}
          fallback={
            <>
              <div ref={homeRef}>
                <Hero menu={menu} settings={settings} variant="split" tone="dark" badge={heroBadge} subtitle={heroSubtitle} />
              </div>
              <CategoryList
                categories={categories}
                settings={settings}
                runtime={runtime}
                tone="dark"
                variant="card"
                layout={layoutSig.effectiveLayout}
                showImages={showImages}
                cols={layoutSig.cols}
                railMode={layoutSig.isHorizontalRails}
                nestedMode={categoryMode === "nested"}
              />
              <div ref={footerRef}>
                <Footer tone="dark" />
              </div>
            </>
          }
        />
      </div>
      {bottomNavCfg.enabled !== false ? (
        <TemplateBottomNav
          props={{
            style: bottomNavCfg.style || "docked",
            items: [
              { id: "home", target: "home", icon: "home", label: "Home" },
              { id: "menu", target: "menu", icon: "menu", label: "Menu" },
              { id: "cart", target: "cart", icon: "cart", label: "Cart" },
              { id: "more", target: "footer", icon: "user", label: "More" },
            ],
          }}
          activeKey={activeBottom}
          onNavigate={handleBottomNav}
          cartCount={Number(runtime?.cartCount || 0)}
          tone="dark"
          contained={builderEnabled}
        />
      ) : null}
    </div>
  );
}
