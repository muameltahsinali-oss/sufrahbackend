import ExperienceNavigation from "../navigation/ExperienceNavigation";
import LayoutRenderer from "../layout/LayoutRenderer";

export default function BuilderRenderer({ TemplateComponent, templateProps }) {
  const navigationType = templateProps?.settings?.experienceNavigation?.type || "bottom-nav";
  const layoutType = templateProps?.settings?.layoutEngine?.type || "feed";

  return (
    <ExperienceNavigation navigationType={navigationType} templateProps={templateProps}>
      <LayoutRenderer layoutType={layoutType} templateProps={templateProps}>
        <TemplateComponent {...templateProps} />
      </LayoutRenderer>
    </ExperienceNavigation>
  );
}
