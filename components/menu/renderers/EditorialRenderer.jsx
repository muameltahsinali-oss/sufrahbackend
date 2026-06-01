import ExperienceNavigation from "../navigation/ExperienceNavigation";
import LayoutRenderer from "../layout/LayoutRenderer";

export default function EditorialRenderer({ TemplateComponent, templateProps }) {
  const navigationType = templateProps?.settings?.experienceNavigation?.type || "tabs";
  const layoutType = templateProps?.settings?.layoutEngine?.type || "magazine";

  return (
    <ExperienceNavigation navigationType={navigationType} templateProps={templateProps}>
      <LayoutRenderer layoutType={layoutType} templateProps={templateProps}>
        <TemplateComponent {...templateProps} />
      </LayoutRenderer>
    </ExperienceNavigation>
  );
}
