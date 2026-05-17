"use client";

import StandardMenuShell from "../_shared/shell/StandardMenuShell";

export default function LuxuryEliteTemplate({ menu, categories, settings, runtime, builder }) {
  return (
    <StandardMenuShell
      templateId="luxury-elite"
      tone="dark"
      menu={menu}
      categories={categories}
      settings={settings}
      runtime={runtime}
      builder={builder}
    />
  );
}
