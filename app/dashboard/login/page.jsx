"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function DashboardLoginRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const next = searchParams.get("next");
    const dest =
      typeof next === "string" && next.startsWith("/dashboard")
        ? `/auth/login?next=${encodeURIComponent(next)}`
        : "/auth/login";
    router.replace(dest);
  }, [router, searchParams]);

  return null;
}

export default function DashboardLoginPage() {
  return (
    <Suspense fallback={null}>
      <DashboardLoginRedirect />
    </Suspense>
  );
}
