"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function TenantMenuEditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const editItem = searchParams.get("editItem");
    const next = new URLSearchParams();
    next.set("tab", "content");
    if (editItem) next.set("editItem", editItem);
    router.replace(`/tenant-dashboard/menu?${next.toString()}`);
  }, [router, searchParams]);

  return null;
}
