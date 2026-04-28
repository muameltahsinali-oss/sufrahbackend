import Gallery from "./Gallery";
import Testimonials from "./Testimonials";
import Spacer from "./Spacer";

/**
 * Render section types that all templates share (gallery / testimonials / spacer).
 * Templates call this from `renderSection` as the final fallthrough so adding
 * new universal types is a one-place change.
 *
 * @param {{type:string, id?:string, props?:object}} section
 * @param {{tone?:'light'|'dark'|'neon', settings?:object, runtime?:object, builder?:object, builderEnabled?:boolean}} ctx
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
  return null;
}

export default renderUniversalSection;
