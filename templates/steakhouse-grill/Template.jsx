"use client";

import { useMemo, useRef } from "react";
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
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";

/**
 * Steakhouse / Grill — dark moody surface, gold accents, dramatic spacing.
 * Ideal for grills, steakhouses, BBQ.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function SteakhouseGrillTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroSubtitle = String(extras.heroSubtitle || "أصول الشواء · لحوم منتقاة بعناية");
  const heroBadge = String(extras.heroBadge || "Steakhouse");
  const heroLocation = String(extras.heroLocation || "").trim();
  function patchExtras(patch) {
    builder?.updateSettings?.({ extras: { ...extras, ...patch } });
  }
  const layoutSig = useMemo(() => layoutFromSettings(settings), [settings]);
  const { tabsCategories, showTabs } = useTabsCategories(categories, categoryMode);
  const categoriesWrapRef = useRef(null);

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);

  function renderSection(s) {
    if (s.type === "hero") {
      return (
        <Hero
          menu={menu}
          settings={settings}
          variant="cover"
          tone="dark"
          badge={heroBadge}
          location={heroLocation}
          subtitle={heroSubtitle}
          builder={builder}
          builderEnabled={builderEnabled}
          onCommitBadge={(v) => patchExtras({ heroBadge: String(v || "") })}
          onCommitLocation={(v) => patchExtras({ heroLocation: String(v || "") })}
        />
      );
    }
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="dark" variant="soft" defaultTitle="Cuts of the day" />;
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
          defaultTitle="من المشواية"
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
              className="mt-5"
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
    if (s.type === "footer") return <Footer tone="dark" />;
    return renderUniversalSection(s, { tone: "dark", settings, runtime, builder, builderEnabled });
  }

  return (
    <div
      className={cn("min-h-[600px] px-4 py-8 sm:px-6 lg:px-8")}
      style={{
        background: "radial-gradient(ellipse at top, rgba(120, 53, 15, 0.18), transparent 50%), #0c0a09",
      }}
    >
      <div className="mx-auto max-w-5xl">
        <SectionsPipe
          sections={settings?.sections}
          renderSection={renderSection}
          builder={builder}
          fallback={
            <>
              <Hero menu={menu} settings={settings} variant="cover" tone="dark" badge={heroBadge} subtitle={heroSubtitle} />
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
              <Footer tone="dark" />
            </>
          }
        />
      </div>
    </div>
  );
}
