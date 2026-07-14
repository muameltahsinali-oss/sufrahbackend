"use client";

import { Suspense } from "react";
import MenuContentPanel from "../../../../../components/dashboard/menu-edit/MenuContentPanel";

function ContentInner() {
  return <MenuContentPanel embedded editorHref={null} />;
}

export default function ResellerMenuContentPage() {
  return (
    <Suspense fallback={null}>
      <ContentInner />
    </Suspense>
  );
}
