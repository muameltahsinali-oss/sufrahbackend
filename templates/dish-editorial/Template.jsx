"use client";

import StandardMenuShell from "../_shared/shell/StandardMenuShell";

export default function DishEditorialTemplate({ menu, categories, settings, runtime, builder }) {
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const tone = String(extras.tone || "light").toLowerCase() === "dark" ? "dark" : "light";
  return (
    <StandardMenuShell
      templateId="dish-editorial"
      tone={tone}
      menu={menu}
      categories={categories}
      settings={settings}
      runtime={runtime}
      builder={builder}
    />
  );
}
