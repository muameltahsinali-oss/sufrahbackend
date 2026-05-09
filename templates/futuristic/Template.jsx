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
 * Futuristic — neon glass morphism, gradient halos, holo badges. Built for
 * brands that want to stand out (creative concept stores, hyper-modern cafés).
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function FuturisticTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const heroBadge = String(extras.heroBadge || "Welcome aboard");
  const heroTitle = String(extras.heroTitle || menu?.name || "Tawlah · Future");
  const heroSubtitle = String(extras.heroSubtitle || "اكتشف القائمة في فضاء جديد");
  const layoutSig = useMemo(() => layoutFromSettings(settings), [settings]);
  const { tabsCategories, showTabs } = useTabsCategories(categories, categoryMode);
  const categoriesWrapRef = useRef(null);

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);

  function renderHero() {
    return (
      <div className="relative overflow-hidden rounded-[var(--safrah-radius)] border border-white/10 shadow-card">
        <div
          className="relative px-6 py-10 sm:px-10 sm:py-14"
          style={{
            background:
              "radial-gradient(ellipse at 20% 10%, rgba(124,58,237,0.45), transparent 55%), radial-gradient(ellipse at 90% 80%, rgba(0,229,255,0.35), transparent 55%), #050514",
          }}
        >
          <div className="absolute inset-0 opacity-30" aria-hidden style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.18) 1px, transparent 1px)", backgroundSize: "26px 26px" }} />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white/85 backdrop-blur">
              <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: "var(--safrah-primary)", boxShadow: "0 0 12px var(--safrah-primary)" }} />
              <EditableText
                enabled={builderEnabled}
                value={heroBadge}
                className="text-[11px] font-bold uppercase tracking-widest text-white/85"
                onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroBadge: String(v || "") } })}
                as="span"
              />
            </span>
            <EditableText
              enabled={builderEnabled}
              value={heroTitle}
              className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl"
              as="h1"
              onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroTitle: String(v || "") } })}
            />
            <EditableText
              enabled={builderEnabled}
              value={heroSubtitle}
              className="mt-2 max-w-md text-sm text-white/70 sm:text-base"
              as="p"
              onCommit={(v) => builder?.updateSettings?.({ extras: { ...extras, heroSubtitle: String(v || "") } })}
            />
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-zinc-900">{initials(menu?.name)}</span>
              {menu?.name || "Tawlah"}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return renderHero();
    if (s.type === "banner") {
      return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="neon" variant="gradient" defaultTitle="Cosmic special" />;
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
          tone="neon"
          variant="card"
          cols={layoutSig.cols}
          showImages={showImages}
          defaultTitle="Stellar picks"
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
              tone="neon"
              className="mt-6"
            />
          ) : null}
          <CategoryList
            categories={categories}
            settings={settings}
            runtime={runtime}
            sectionRefs={sectionRefs}
            tone="neon"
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
    return renderUniversalSection(s, { tone: "neon", settings, runtime, builder, builderEnabled });
  }

  return (
    <div
      className={cn("min-h-[600px] px-4 py-8 sm:px-6 lg:px-8")}
      style={{
        background: "linear-gradient(180deg, #050514 0%, #0a0a1a 100%)",
      }}
    >
      <div className="mx-auto max-w-6xl">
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
                tone="neon"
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
