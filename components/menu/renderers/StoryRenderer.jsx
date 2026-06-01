import ExperienceNavigation from "../navigation/ExperienceNavigation";
import LayoutRenderer from "../layout/LayoutRenderer";

export default function StoryRenderer({ TemplateComponent, templateProps }) {
  // Story experiences might hide navigation by default
  const navigationType = templateProps?.settings?.experienceNavigation?.type || "hidden";
  const layoutType = templateProps?.settings?.layoutEngine?.type || "story";

  return (
    <ExperienceNavigation navigationType={navigationType} templateProps={templateProps}>
      <LayoutRenderer layoutType={layoutType} templateProps={templateProps}>
        <TemplateComponent {...templateProps} />
      </LayoutRenderer>
    </ExperienceNavigation>
  );
}
