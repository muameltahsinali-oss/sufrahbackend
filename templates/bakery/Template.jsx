"use client";

import StandardMenuShell from "../_shared/shell/StandardMenuShell";

export default function BakeryTemplate({ menu, categories, settings, runtime, builder }) {
  return (
    <StandardMenuShell
      templateId="bakery"
      tone="light"
      menu={menu}
      categories={categories}
      settings={settings}
      runtime={runtime}
      builder={builder}
    />
  );
}
