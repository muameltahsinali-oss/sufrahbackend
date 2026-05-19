"use client";

import StandardMenuShell from "../_shared/shell/StandardMenuShell";

export default function PizzaItalianTemplate({ menu, categories, settings, runtime, builder }) {
  return (
    <StandardMenuShell
      templateId="pizza-italian"
      tone="light"
      menu={menu}
      categories={categories}
      settings={settings}
      runtime={runtime}
      builder={builder}
    />
  );
}
