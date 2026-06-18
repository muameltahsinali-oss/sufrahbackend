import Gallery from "./Gallery";
import Testimonials from "./Testimonials";
import Spacer from "./Spacer";
import HorizontalRail from "./HorizontalRail";
import TemplateBottomNav from "./TemplateBottomNav";
import CategoryTabs from "./CategoryTabs";
import SmartBanner from "./SmartBanner";

/**
 * Render section types that all templates share (gallery / testimonials / spacer).
 * Templates call this from `renderSection` as the final fallthrough so adding
 * new universal types is a one-place change.
 *
 * @param {{type:string, id?:string, props?:object}} section
 * @param {{
 *  tone?:'light'|'dark'|'neon',
 *  settings?:object,
 *  runtime?:object,
 *  builder?:object,
 *  builderEnabled?:boolean,
 *  categories?:Array,
 *  activeCategoryId?:string,
 *  onSelectCategory?:Function,
 *  flatItems?:Array,
 *  bottomNavActiveKey?:string,
 *  onBottomNavNavigate?:Function
 * }} ctx
 * @returns {React.ReactNode|null}
 */
export function renderUniversalSection(section, ctx = {}) {
  if (!section || typeof section !== "object") return null;
  const type = String(section.type || "").toLowerCase();
  const tone = ctx.tone || "light";
  const builder = ctx.builder;
  const builderEnabled = Boolean(ctx.builderEnabled);

  if (type === "gallery") {
    return (
      <Gallery
        props={section.props}
        sectionId={section.id}
        builder={builder}
        builderEnabled={builderEnabled}
        tone={tone}
      />
    );
  }
  if (type === "testimonials") {
    return (
      <Testimonials
        props={section.props}
        sectionId={section.id}
        builder={builder}
        builderEnabled={builderEnabled}
        tone={tone}
      />
    );
  }
  if (type === "spacer") {
    return <Spacer props={section.props} builderEnabled={builderEnabled} />;
  }
  if (type === "horizontalrail") {
    return (
      <HorizontalRail
        props={section.props}
        sectionId={section.id}
        flatItems={ctx.flatItems}
        settings={ctx.settings}
        runtime={ctx.runtime}
        builder={builder}
        builderEnabled={builderEnabled}
        tone={tone}
      />
    );
  }
  if (type === "categorynavigator") {
    if (!Array.isArray(ctx.categories) || ctx.categories.length === 0) return null;
    return (
      <CategoryTabs
        categories={ctx.categories}
        activeId={ctx.activeCategoryId}
        onSelect={ctx.onSelectCategory}
        tone={tone}
        className="mt-4"
      />
    );
  }
  if (type === "banner") {
    return (
      <SmartBanner
        variant="section"
        sectionProps={section.props}
        settings={ctx.settings}
        flatItems={ctx.flatItems}
        locale={ctx.locale}
        sectionId={section.id}
        builder={builder}
        builderEnabled={builderEnabled}
        tone={tone}
        onNavigate={ctx.onBannerNavigate}
      />
    );
  }
  if (type === "bottomdock") {
    if (ctx.bottomNavDisabled) return null;
    if (section?.props?.enabled === false) return null;
    return (
      <TemplateBottomNav
        props={section.props}
        activeKey={ctx.bottomNavActiveKey}
        onNavigate={ctx.onBottomNavNavigate}
        cartCount={Number(ctx.runtime?.cartCount || 0)}
        tone={tone}
        contained={builderEnabled}
      />
    );
  }
  return null;
}

export default renderUniversalSection;
