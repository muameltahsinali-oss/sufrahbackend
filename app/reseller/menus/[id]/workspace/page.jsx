"use client";

import { Suspense } from "react";
import MenuWorkspace from "../../../../../components/dashboard/menu-edit/MenuWorkspace";

export default function ResellerMenuWorkspacePage() {
  return (
    <Suspense fallback={null}>
      <MenuWorkspace />
    </Suspense>
  );
}
