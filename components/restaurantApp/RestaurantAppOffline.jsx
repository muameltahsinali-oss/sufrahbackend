"use client";

export default function RestaurantAppOffline({ onRetry }) {
  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-zinc-50 px-6 text-center"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div
        className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B0B0C] text-brand"
        aria-hidden
      >
        <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none">
          <path
            d="M2 8.5h20M4 8.5V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5M8 8.5V6a4 4 0 0 1 8 0v2.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M2 12h4M18 12h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      <h1 className="text-xl font-bold text-zinc-900">لا يوجد اتصال بالإنترنت</h1>
      <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-600">
        تحقق من الشبكة ثم أعد المحاولة. طلبات المطعم والإشعارات تحتاج اتصالاً نشطاً.
      </p>
      <button
        type="button"
        onClick={() => onRetry?.()}
        className="mt-8 rounded-full bg-[color:var(--brand-red,#E11D2E)] px-8 py-3 text-sm font-bold text-white shadow-lg active:scale-[0.98]"
      >
        إعادة المحاولة
      </button>
    </div>
  );
}
