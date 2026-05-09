"use client";

import { useMemo, useRef } from "react";
import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import { layoutFromSettings } from "../_shared/layoutFromSettings";
import { useTabsCategories } from "../_shared/hooks/useTabsCategories";
import Banner from "../_shared/parts/Banner";
import FeaturedGrid from "../_shared/parts/FeaturedGrid";
import CategoryList from "../_shared/parts/CategoryList";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";
import { initials } from "../_shared/utils/initials";

/**
 * Kids & Family — playful pastel hero with rounded shapes, soft colors,
 * cheerful badges, larger touch targets.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function KidsFamilyTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroBadge = String(extras.heroBadge || "Family fun");
  const heroSubtitle = String(extras.heroSubtitle || "وجبات كبار وصغار · ألعاب · حلويات لذيذة");
  const layoutSig = useMemo(() => layoutFromSettings(settings), [settings]);
  const { tabsCategories, showTabs } = useTabsCategories(categories, categoryMode);
  const categoriesWrapRef = useRef(null);

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);

  function renderHero() {
    return (
      <div className="relative overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white shadow-soft">
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full" style={{ background: "var(--safrah-primary)", opacity: 0.18 }} aria-hidden />
        <div className="absolute -left-6 bottom-2 h-24 w-24 rounded-full" style={{ background: "var(--safrah-accent, #fbbf24)", opacity: 0.22 }} aria-hidden />
        <div className="absolute right-1/3 top-4 h-12 w-12 rounded-full bg-pink-200/50" aria-hidden />

        <div className="relative px-6 py-8 sm:px-8 sm:py-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
            <span aria-hidden>★</span>
            <EditableText
              enabled={builderEnabled}
              value={heroBadge}
              className="text-xs font-bold text-amber-900"
              onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroBadge: String(v || "") } })}
              as="span"
            />
          </span>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl">
            {menu?.name || "Family Menu"}
          </h1>
          <EditableText
            enabled={builderEnabled}
            value={heroSubtitle}
            className="mt-2 max-w-md text-sm text-zinc-700"
            onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroSubtitle: String(v || "") } })}
            as="p"
          />
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-bold text-white">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-zinc-900">
              {initials(menu?.name)}
            </span>
            {menu?.name || "Tawlah"}
          </div>
        </div>
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return renderHero();
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="gradient" defaultTitle="عروض العائلة" />;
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
          defaultTitle="مختارات الأطفال"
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
    if (s.type === "footer") return <Footer tone="light" />;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled });
  }

  return (
    <div className={cn("mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8")}>
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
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
            <Footer tone="light" />
          </>
        }
      />
    </div>
  );
}
