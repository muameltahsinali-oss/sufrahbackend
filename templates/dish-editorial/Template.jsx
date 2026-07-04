"use client";

import StandardMenuShell from "../_shared/shell/StandardMenuShell";

export default function DishEditorialTemplate({ menu, categories, settings, runtime, builder }) {
  return (
    <StandardMenuShell
      templateId="dish-editorial"
      tone="dark"
      menu={menu}
      categories={categories}
      settings={settings}
      runtime={runtime}
      builder={builder}
    />
  );
}
