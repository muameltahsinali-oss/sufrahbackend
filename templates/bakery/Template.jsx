"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { layoutFromSettings } from "../_shared/layoutFromSettings";
import { useTabsCategories } from "../_shared/hooks/useTabsCategories";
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

/**
 * Bakery — pastel surface, large 4:3 photos, poster-style item cards.
 * Designed for pastries, croissants, cakes.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function BakeryTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const bottomNavCfg =
    settings?.bottomNav && typeof settings.bottomNav === "object" ? settings.bottomNav : {};
  const heroSubtitle = String(extras.heroSubtitle || "خبز طازج كل صباح · حلويات بنكهات بيتية");
  const heroBadge = String(extras.heroBadge || "Bakery");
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
            tone="light"
            badge={heroBadge}
            subtitle={heroSubtitle}
            builder={builder}
            builderEnabled={builderEnabled}
          />
        </div>
      );
    }
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="soft" defaultTitle="مخبوزات الفرن" />;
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
          tone="light"
          variant="poster"
          cols={layoutSig.cols}
          showImages={showImages}
          defaultTitle="مفضلات الفرن"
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
            variant="poster"
            layout={layoutSig.effectiveLayout}
            showImages={showImages}
            cols={layoutSig.cols}
            railMode={layoutSig.isHorizontalRails}
            nestedMode={categoryMode === "nested"}
          />
        </div>
      );
    }
    if (s.type === "footer") return <div ref={footerRef}><Footer tone="light" note="مع كل قطعة قصة لذيذة" /></div>;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled, bottomNavDisabled: true });
  }

  return (
    <div
      className={cn("relative mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:px-8")}
      style={{
        backgroundImage:
          "radial-gradient(circle at 15% 0%, rgba(251, 191, 158, 0.15), transparent 40%), radial-gradient(circle at 90% 30%, rgba(254, 215, 170, 0.18), transparent 35%)",
      }}
    >
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            <div ref={homeRef}>
              <Hero menu={menu} settings={settings} variant="split" tone="light" badge={heroBadge} subtitle={heroSubtitle} />
            </div>
            <CategoryList
              categories={categories}
              settings={settings}
              runtime={runtime}
              tone="light"
              variant="poster"
              layout={layoutSig.effectiveLayout}
              showImages={showImages}
              cols={layoutSig.cols}
              railMode={layoutSig.isHorizontalRails}
              nestedMode={categoryMode === "nested"}
            />
            <div ref={footerRef}>
              <Footer tone="light" />
            </div>
          </>
        }
      />
      {bottomNavCfg.enabled !== false ? (
        <TemplateBottomNav
          props={{
            style: bottomNavCfg.style || "floating",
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
          tone="light"
          contained={builderEnabled}
        />
      ) : null}
    </div>
  );
}
