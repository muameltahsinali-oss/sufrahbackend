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
 * Cafe Modern — warm, list-friendly, designed for cafés and brunch spots.
 * Uses serif accents for headings and natural cream tones via CSS vars.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function CafeModernTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroQuote = String(extras.heroQuote || "Slow mornings, warm cups.");
  const heroBadge = String(extras.heroBadge || "مقهى");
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
        <div className="space-y-2">
          <Hero
            menu={menu}
            settings={settings}
            variant="split"
            tone="light"
            badge={heroBadge}
            location={heroLocation}
            builder={builder}
            builderEnabled={builderEnabled}
            subtitle={heroQuote}
            onCommitBadge={(v) => patchExtras({ heroBadge: String(v || "") })}
            onCommitLocation={(v) => patchExtras({ heroLocation: String(v || "") })}
          />
        </div>
      );
    }
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="soft" defaultTitle="عرض اليوم" />;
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
          variant="list"
          cols={layoutSig.cols}
          showImages={showImages}
          defaultTitle="مختارات الباريستا"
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
              className="mt-6"
            />
          ) : null}
          <CategoryList
            categories={categories}
            settings={settings}
            runtime={runtime}
            sectionRefs={sectionRefs}
            tone="light"
            variant="list"
            layout={layoutSig.effectiveLayout}
            showImages={showImages}
            cols={layoutSig.cols}
            railMode={layoutSig.isHorizontalRails}
            nestedMode={categoryMode === "nested"}
          />
        </div>
      );
    }
    if (s.type === "footer") return <Footer tone="light" note={heroQuote ? `“${heroQuote}”` : undefined} />;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled });
  }

  return (
    <div className={cn("mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8")}>
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            <Hero menu={menu} settings={settings} variant="split" tone="light" badge={heroBadge} subtitle={heroQuote} />
            <CategoryList
              categories={categories}
              settings={settings}
              runtime={runtime}
              tone="light"
              variant="list"
              layout={layoutSig.effectiveLayout}
              showImages={showImages}
              cols={layoutSig.cols}
              railMode={layoutSig.isHorizontalRails}
              nestedMode={categoryMode === "nested"}
            />
            <Footer tone="light" />
          </>
        }
      />
    </div>
  );
}
