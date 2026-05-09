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
 * Pizza Italian — rustic kraft surface, tomato red + olive accents, serif headings.
 * Strong "Today's specials" banner energy.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function PizzaItalianTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroSubtitle = String(extras.heroSubtitle || "بيتزا تقليدية بنكهة إيطالية أصيلة");
  const heroBadge = String(extras.heroBadge || "Trattoria");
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
          tone="light"
          badge={heroBadge}
          subtitle={heroSubtitle}
          builder={builder}
          builderEnabled={builderEnabled}
        />
      );
    }
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="gradient" defaultTitle="Today's specials" />;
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
          variant="card"
          cols={layoutSig.cols}
          showImages={showImages}
          defaultTitle="الأكثر طلباً"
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
    if (s.type === "footer") return <Footer tone="light" note="Buon appetito · صحتين" />;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled });
  }

  return (
    <div
      className={cn("mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8")}
      style={{
        backgroundImage:
          "repeating-linear-gradient(45deg, rgba(146, 64, 14, 0.025) 0px, rgba(146, 64, 14, 0.025) 2px, transparent 2px, transparent 6px)",
      }}
    >
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            <Hero menu={menu} settings={settings} variant="cover" tone="light" badge={heroBadge} subtitle={heroSubtitle} />
            <CategoryList
              categories={categories}
              settings={settings}
              runtime={runtime}
              tone="light"
              variant="card"
              layout={layoutSig.effectiveLayout}
              showImages={showImages}
              cols={layoutSig.cols}
              railMode={layoutSig.isHorizontalRails}
              nestedMode={categoryMode === "nested"}
            />
            <Footer tone="light" note="Buon appetito · صحتين" />
          </>
        }
      />
    </div>
  );
}
