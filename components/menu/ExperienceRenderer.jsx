import BuilderRenderer from "./renderers/BuilderRenderer";
import BrandRenderer from "./renderers/BrandRenderer";
import EditorialRenderer from "./renderers/EditorialRenderer";
import AppRenderer from "./renderers/AppRenderer";
import StoryRenderer from "./renderers/StoryRenderer";

export default function ExperienceRenderer({ experienceType, TemplateComponent, templateProps }) {
  switch (experienceType) {
    case "builder":
      return <BuilderRenderer TemplateComponent={TemplateComponent} templateProps={templateProps} />;
    case "brand":
      return <BrandRenderer TemplateComponent={TemplateComponent} templateProps={templateProps} />;
    case "editorial":
      return <EditorialRenderer TemplateComponent={TemplateComponent} templateProps={templateProps} />;
    case "app":
      return <AppRenderer TemplateComponent={TemplateComponent} templateProps={templateProps} />;
    case "story":
      return <StoryRenderer TemplateComponent={TemplateComponent} templateProps={templateProps} />;
    default:
      // Fallback for backwards compatibility
      return <BuilderRenderer TemplateComponent={TemplateComponent} templateProps={templateProps} />;
  }
}
