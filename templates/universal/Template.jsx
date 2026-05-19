"use client";

import StandardMenuShell from "../_shared/shell/StandardMenuShell";

export default function UniversalTemplate({ menu, categories, settings, runtime, builder }) {
  return (
    <StandardMenuShell
      templateId="universal"
      tone="light"
      menu={menu}
      categories={categories}
      settings={settings}
      runtime={runtime}
      builder={builder}
    />
  );
}
