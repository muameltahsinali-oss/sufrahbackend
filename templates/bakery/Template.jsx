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
 * Bakery — pastel surface, large 4:3 photos, poster-style item cards.
 * Designed for pastries, croissants, cakes.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function BakeryTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const layout = String(settings?.layout || "grid");
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroSubtitle = String(extras.heroSubtitle || "خبز طازج كل صباح · حلويات بنكهات بيتية");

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
          badge="Bakery"
          subtitle={heroSubtitle}
          builder={builder}
          builderEnabled={builderEnabled}
        />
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
          cols={3}
          showImages={showImages}
          defaultTitle="مفضلات الفرن"
        />
      );
    }
    if (s.type === "categories") {
      return (
        <>
          <CategoryTabs categories={categories} activeId={activeId} onSelect={scrollTo} tone="light" className="mt-5" />
          <CategoryList
            categories={categories}
            settings={settings}
            runtime={runtime}
            sectionRefs={sectionRefs}
            tone="light"
            variant="poster"
            layout={layout}
            showImages={showImages}
            cols={3}
          />
        </>
      );
    }
    if (s.type === "footer") return <Footer tone="light" note="مع كل قطعة قصة لذيذة" />;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled });
  }

  return (
    <div
      className={cn("mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8")}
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
            <Hero menu={menu} settings={settings} variant="split" tone="light" badge="Bakery" subtitle={heroSubtitle} />
            <CategoryList categories={categories} settings={settings} runtime={runtime} tone="light" variant="poster" layout={layout} showImages={showImages} cols={3} />
            <Footer tone="light" />
          </>
        }
      />
    </div>
  );
}
