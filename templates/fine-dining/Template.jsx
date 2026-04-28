"use client";

import { cn } from "../../components/ui/cn";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import Hero from "../_shared/parts/Hero";
import Banner from "../_shared/parts/Banner";
import FeaturedGrid from "../_shared/parts/FeaturedGrid";
import CategoryList from "../_shared/parts/CategoryList";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";

/**
 * Fine Dining — editorial layout, generous serif typography, minimal images,
 * minimal item cards (no photos by default).
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function FineDiningTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const showImages = settings?.showImages === true; // default off for fine dining vibe
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroSubtitle = String(extras.heroSubtitle || "تجربة طعام راقية · أصناف موسمية");
  const heroBadge = String(extras.heroBadge || "Chef's selection");

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);

  function renderSection(s) {
    if (s.type === "hero") {
      return (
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
      );
    }
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="soft" defaultTitle="Tasting menu" />;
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
          variant="minimal"
          cols={1}
          showImages={false}
          defaultTitle="Signature courses"
        />
      );
    }
    if (s.type === "categories") {
      return (
        <>
          <CategoryTabs categories={categories} activeId={activeId} onSelect={scrollTo} tone="light" className="mt-8" />
          <CategoryList
            categories={categories}
            settings={settings}
            runtime={runtime}
            sectionRefs={sectionRefs}
            tone="light"
            variant="minimal"
            layout="list"
            showImages={showImages}
            cols={1}
          />
        </>
      );
    }
    if (s.type === "footer") return <Footer tone="light" note="Crafted with seasonal ingredients" />;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled });
  }

  return (
    <div
      className={cn("mx-auto max-w-3xl px-6 py-10 sm:px-8 lg:px-10")}
      style={{ fontFamily: "ui-serif, Georgia, Cambria, Times New Roman, serif" }}
    >
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            <Hero menu={menu} settings={settings} variant="split" tone="light" badge={heroBadge} subtitle={heroSubtitle} />
            <CategoryList categories={categories} settings={settings} runtime={runtime} tone="light" variant="minimal" layout="list" showImages={false} />
            <Footer tone="light" />
          </>
        }
      />
    </div>
  );
}
