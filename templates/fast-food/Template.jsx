"use client";

import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import Banner from "../_shared/parts/Banner";
import FeaturedGrid from "../_shared/parts/FeaturedGrid";
import CategoryList from "../_shared/parts/CategoryList";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";
import { initials } from "../_shared/utils/initials";

/**
 * Fast Food — high-energy hero with badge + combo banner. Compact grid,
 * upper-cased meta tags. Designed for burger / fried / fast-casual.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function FastFoodTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroBadge = String(extras.heroBadge || "Hot now");
  const heroTitle = String(extras.heroTitle || menu?.name || "Fast Bites");
  const heroSubtitle = String(extras.heroSubtitle || "Order fast. Picked fresh.");

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);

  function renderHero() {
    return (
      <div className="relative overflow-hidden rounded-[var(--safrah-radius)] shadow-card">
        <div
          className="relative px-5 py-7 text-white sm:px-7 sm:py-10"
          style={{
            background:
              "linear-gradient(120deg, var(--safrah-primary) 0%, var(--safrah-accent, #facc15) 110%)",
          }}
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-black/25 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-white" />
              <EditableText
                enabled={builderEnabled}
                value={heroBadge}
                className="text-[11px] font-bold uppercase tracking-wider text-white"
                onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroBadge: String(v || "") } })}
                as="span"
              />
            </span>
          </div>
          <EditableText
            enabled={builderEnabled}
            value={heroTitle}
            className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl"
            as="h1"
            onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroTitle: String(v || "") } })}
          />
          <EditableText
            enabled={builderEnabled}
            value={heroSubtitle}
            className="mt-1 max-w-md text-sm text-white/90"
            as="p"
            onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroSubtitle: String(v || "") } })}
          />
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase text-white backdrop-blur">
            <span className="h-6 w-6 grid place-items-center rounded-full bg-white text-zinc-900">{initials(menu?.name)}</span>
            {menu?.name || "Fast Bites"}
          </div>
        </div>
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return renderHero();
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="gradient" defaultTitle="Combo deals" />;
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
          cols={3}
          showImages={showImages}
          defaultTitle="Top picks"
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
            layout={String(settings?.layout || "grid")}
            showImages={showImages}
            cols={3}
          />
        </>
      );
    }
    if (s.type === "footer") return <Footer tone="light" />;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled });
  }

  return (
    <div className={cn("mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8")} style={{ fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif" }}>
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
            <CategoryList categories={categories} settings={settings} runtime={runtime} tone="light" variant="card" layout={String(settings?.layout || "grid")} showImages={showImages} cols={3} />
            <Footer tone="light" />
          </>
        }
      />
    </div>
  );
}
