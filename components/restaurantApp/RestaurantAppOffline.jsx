"use client";

export default function RestaurantAppOffline({ onRetry }) {
  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-zinc-50 px-6 text-center"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-200 text-2xl" aria-hidden>
        📡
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
