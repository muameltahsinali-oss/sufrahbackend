"use client";

import { Suspense } from "react";
import MenuWorkspace from "../../../components/dashboard/menu-edit/MenuWorkspace";
import { Skeleton } from "../../../components/ui/Skeleton";

function MenuWorkspaceFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full max-w-md" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="min-h-[320px] w-full rounded-2xl" />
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
