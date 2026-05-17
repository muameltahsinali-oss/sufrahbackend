"use client";

import StandardMenuShell from "../_shared/shell/StandardMenuShell";

export default function FastFoodModernTemplate({ menu, categories, settings, runtime, builder }) {
  return (
    <StandardMenuShell
      templateId="fast-food-modern"
      tone="light"
      menu={menu}
      categories={categories}
      settings={settings}
      runtime={runtime}
      builder={builder}
    />
  );
}
