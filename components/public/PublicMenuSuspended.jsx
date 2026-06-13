"use client";

import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";

export default function PublicMenuSuspended({ menuName }) {
  const { isAr } = useI18n();

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-zinc-50 px-6 text-center">
      <div className="max-w-md space-y-4">
        <div className="text-4xl" aria-hidden>
          ⏸
        </div>
        <h1 className="text-xl font-semibold text-zinc-900">
          {isAr ? "القائمة غير متاحة مؤقتاً" : "This menu is temporarily unavailable"}
        </h1>
        {menuName ? (
          <p className="text-sm text-zinc-600">{menuName}</p>
        ) : null}
        <p className="text-sm text-zinc-600 leading-relaxed">
          {isAr
            ? "انتهى اشتراك هذا المطعم. يرجى التواصل مع إدارة المطعم."
            : "This restaurant's subscription is inactive. Please contact the restaurant directly."}
        </p>
        <Link
          href="/"
          className="inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800"
        >
          {isAr ? "العودة للرئيسية" : "Back to home"}
        </Link>
      </div>
    </div>
  );
}
