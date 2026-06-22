"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TenantMenuAppearancePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/tenant-dashboard/menu/settings?templateLocked=1");
  }, [router]);

  return null;
}
