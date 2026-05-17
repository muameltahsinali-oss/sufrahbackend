"use client";

import StandardMenuShell from "../_shared/shell/StandardMenuShell";

export default function ClayRevealTemplate({ menu, categories, settings, runtime, builder }) {
  return (
    <StandardMenuShell
      templateId="clay-reveal"
      tone="light"
      menu={menu}
      categories={categories}
      settings={settings}
      runtime={runtime}
      builder={builder}
    />
  );
}
