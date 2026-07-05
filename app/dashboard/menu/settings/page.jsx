"use client";

import MenuSettingsWorkspace from "../../../../components/dashboard/menu-edit/MenuSettingsWorkspace";

export default function MenuSettingsPage() {
  return (
    <MenuSettingsWorkspace
      fallbackHref="/dashboard"
      templatesHref="/dashboard/templates"
      variant="owner"
    />
  );
}
