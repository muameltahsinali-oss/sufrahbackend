import Gallery from "./Gallery";
import Testimonials from "./Testimonials";
import Spacer from "./Spacer";
import HorizontalRail from "./HorizontalRail";
import TemplateBottomNav from "./TemplateBottomNav";
import CategoryTabs from "./CategoryTabs";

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
  if (type === "bottomdock") {
    if (section?.props?.enabled === false) return null;
    return (
      <TemplateBottomNav
        props={section.props}
        sectionId={section.id}
        builder={builder}
        builderEnabled={builderEnabled}
        activeKey={ctx.bottomNavActiveKey}
        onNavigate={ctx.onBottomNavNavigate}
        className="fixed inset-x-0 bottom-4 z-30 mx-auto w-full max-w-md px-3 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5"
      />
    );
  }
  return null;
}

export default renderUniversalSection;
