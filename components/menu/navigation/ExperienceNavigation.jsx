import BottomNavRenderer from "./BottomNavRenderer";
import TabsRenderer from "./TabsRenderer";
import SidebarRenderer from "./SidebarRenderer";
import FloatingDockRenderer from "./FloatingDockRenderer";

export default function ExperienceNavigation({ navigationType, templateProps, children }) {
  if (navigationType === "hidden") {
    return <>{children}</>;
  }

  switch (navigationType) {
    case "tabs":
      return <TabsRenderer templateProps={templateProps}>{children}</TabsRenderer>;
    case "sidebar":
      return <SidebarRenderer templateProps={templateProps}>{children}</SidebarRenderer>;
    case "floating-dock":
      return <FloatingDockRenderer templateProps={templateProps}>{children}</FloatingDockRenderer>;
    case "bottom-nav":
    default:
      return <BottomNavRenderer templateProps={templateProps}>{children}</BottomNavRenderer>;
  }
}
