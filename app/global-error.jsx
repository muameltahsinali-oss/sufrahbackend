"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      Sentry.captureException(error);
    }
  }, [error]);

  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-dvh bg-paper p-6 font-sans text-ink">
        <div className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <h1 className="text-xl font-bold text-rose-900">خطأ في التطبيق</h1>
          <p className="mt-2 text-sm text-rose-800">نعمل على إصلاح المشكلة. جرّب مرة أخرى.</p>
          <button
            type="button"
            className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
            onClick={() => reset()}
          >
            إعادة المحاولة
          </button>
        </div>
      </body>
    </html>
  );
}
