"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Unified editing lives under `/dashboard/menu?tab=content`. */
export default function MenuItemsRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard/menu?tab=content");
  }, [router]);
  return null;
}
