import ExperienceNavigation from "../navigation/ExperienceNavigation";
import LayoutRenderer from "../layout/LayoutRenderer";
import { getTemplateEntry, resolveTemplateId } from "../../../templates/registry";

export default function AppRenderer({ TemplateComponent, templateProps }) {
  const navigationType = templateProps?.settings?.experienceNavigation?.type || "bottom-nav";
  const templateId = resolveTemplateId(templateProps?.menu?.template);
  const registryLayout =
    getTemplateEntry(templateId)?.layoutType ||
    getTemplateEntry(templateId)?.defaultSettings?.layoutEngine?.type;
  const layoutType =
    templateProps?.settings?.layoutEngine?.type || registryLayout || "app";

  return (
    <ExperienceNavigation navigationType={navigationType} templateProps={templateProps}>
      <LayoutRenderer layoutType={layoutType} templateProps={templateProps}>
        <TemplateComponent {...templateProps} />
      </LayoutRenderer>
    </ExperienceNavigation>
  );
}
