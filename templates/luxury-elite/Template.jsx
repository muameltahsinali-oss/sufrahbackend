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
 * Luxury Elite — premium dark surface with champagne/gold accents, split hero,
 * spacious cards, refined animations.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function LuxuryEliteTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const layout = String(settings?.layout || "grid");
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroSubtitle = String(extras.heroSubtitle || "Curated by our chef · Redefining elegance");
  const heroBadge = String(extras.heroBadge || "Maison");

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);

  function renderSection(s) {
    if (s.type === "hero") {
      return (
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
          cols={2}
          showImages={showImages}
          defaultTitle="Signature dishes"
        />
      );
    }
    if (s.type === "categories") {
      return (
        <>
          <CategoryTabs categories={categories} activeId={activeId} onSelect={scrollTo} tone="dark" className="mt-6" />
          <CategoryList
            categories={categories}
            settings={settings}
            runtime={runtime}
            sectionRefs={sectionRefs}
            tone="dark"
            variant="card"
            layout={layout}
            showImages={showImages}
            cols={2}
          />
        </>
      );
    }
    if (s.type === "footer") return <Footer tone="dark" note="An experience worth savoring" />;
    return renderUniversalSection(s, { tone: "dark", settings, runtime, builder, builderEnabled });
  }

  return (
    <div
      className={cn("min-h-[600px] px-4 py-10 sm:px-6 lg:px-8")}
      style={{
        background:
          "radial-gradient(ellipse at top, rgba(212, 175, 55, 0.10), transparent 50%), linear-gradient(180deg, #0a0a0a 0%, #111111 100%)",
        fontFamily: "ui-serif, Georgia, Cambria, serif",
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
              <Hero menu={menu} settings={settings} variant="split" tone="dark" badge={heroBadge} subtitle={heroSubtitle} />
              <CategoryList categories={categories} settings={settings} runtime={runtime} tone="dark" variant="card" layout={layout} showImages={showImages} cols={2} />
              <Footer tone="dark" />
            </>
          }
        />
      </div>
    </div>
  );
}
