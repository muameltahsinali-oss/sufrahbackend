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
 * Pizza Italian — rustic kraft surface, tomato red + olive accents, serif headings.
 * Strong "Today's specials" banner energy.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function PizzaItalianTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const layout = String(settings?.layout || "grid");
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroSubtitle = String(extras.heroSubtitle || "بيتزا تقليدية بنكهة إيطالية أصيلة");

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
          badge="Trattoria"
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
          cols={2}
          showImages={showImages}
          defaultTitle="الأكثر طلباً"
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
            variant="card"
            layout={layout}
            showImages={showImages}
            cols={2}
          />
        </>
      );
    }
    if (s.type === "footer") return <Footer tone="light" note="Buon appetito · صحتين" />;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled });
  }

  return (
    <div
      className={cn("mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8")}
      style={{
        fontFamily: "ui-serif, Georgia, Cambria, serif",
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
            <Hero menu={menu} settings={settings} variant="cover" tone="light" badge="Trattoria" subtitle={heroSubtitle} />
            <CategoryList categories={categories} settings={settings} runtime={runtime} tone="light" variant="card" layout={layout} showImages={showImages} cols={2} />
            <Footer tone="light" note="Buon appetito · صحتين" />
          </>
        }
      />
    </div>
  );
}
