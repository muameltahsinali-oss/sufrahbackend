"use client";

import { useEffect } from "react";
import RouteErrorCard, { RouteErrorButton } from "../../components/ui/RouteErrorCard";
import { hideNativeSplash } from "../../lib/native/splash";

export default function RestaurantAppError({ error, reset }) {
  useEffect(() => {
    console.error(error);
    hideNativeSplash().catch(() => {});
  }, [error]);

  return (
    <div className="min-h-dvh bg-zinc-50 px-4 py-10" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <RouteErrorCard
        title="حدث خطأ غير متوقع"
        description="تعذر تحميل شاشة التطبيق. أعد المحاولة."
        primaryAction={<RouteErrorButton onClick={() => reset()}>إعادة المحاولة</RouteErrorButton>}
        secondaryAction={
          <RouteErrorButton href="/app/login" variant="secondary">
            تسجيل الدخول
          </RouteErrorButton>
        }
      />
    </div>
  );
}
