"use client";

import { BrandLogo } from "../ui/BrandLogo";

export default function RestaurantAppSplash({ message = "جاري تجهيز جلسة طاولة…" }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B0B0C] text-white"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex flex-col items-center gap-6 px-8 text-center">
        <BrandLogo className="h-14 w-auto brightness-0 invert" />
        <div className="h-1 w-28 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[color:var(--brand-red,#E11D2E)]" />
        </div>
        <p className="text-sm font-medium text-white/75">{message}</p>
      </div>
    </div>
  );
}
