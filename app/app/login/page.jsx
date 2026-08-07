"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import PhoneOtpAuthCard from "../../../components/auth/PhoneOtpAuthCard";
import RestaurantAppSplash from "../../../components/restaurantApp/RestaurantAppSplash";

function LoginInner() {
  const search = useSearchParams();
  const error = search.get("error");

  return (
    <div className="mx-auto max-w-md py-4">
      {error === "role" ? (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          هذا التطبيق مخصص لمالك المطعم والكاشير فقط. سجّل الدخول بحساب مطعم.
        </div>
      ) : null}
      <PhoneOtpAuthCard mode="login" surface="restaurant-app" />
    </div>
  );
}

export default function RestaurantAppLoginPage() {
  return (
    <Suspense fallback={<RestaurantAppSplash message="جاري فتح تسجيل الدخول…" />}>
      <LoginInner />
    </Suspense>
  );
}
