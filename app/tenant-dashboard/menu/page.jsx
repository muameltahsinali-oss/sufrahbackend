"use client";

import { Suspense } from "react";
import MenuWorkspace from "../../../components/dashboard/menu-edit/MenuWorkspace";

function MenuWorkspaceFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
    </div>
  );
}

export default function TenantMenuPage() {
  return (
    <Suspense fallback={<MenuWorkspaceFallback />}>
      <MenuWorkspace />
    </Suspense>
  );
}
