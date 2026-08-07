"use client";

import Link from "next/link";
import { useMenuContext } from "../../../store/menuContext";

export default function RestaurantAppMenuPage() {
  const activeMenu = useMenuContext((s) => s.activeMenu);

  return (
    <div className="space-y-4 py-2">
      <h1 className="text-xl font-bold text-zinc-900">المنيو</h1>
      <p className="text-sm text-zinc-500">
        راجع منيوك المنشور وبدّل المطعم النشط من التطبيق. التحرير التفصيلي يبقى في لوحة الويب على جهاز الكمبيوتر.
      </p>

      {activeMenu?.id ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">المطعم النشط</p>
          <p className="mt-1 text-base font-bold text-zinc-900">{activeMenu.name || "بدون اسم"}</p>
          {activeMenu.slug ? (
            <p className="mt-1 truncate text-xs text-zinc-500" dir="ltr">
              /{activeMenu.slug}
            </p>
          ) : null}
        </div>
      ) : null}

      {activeMenu?.slug ? (
        <a
          href={`/${activeMenu.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-2xl bg-[color:var(--brand-red,#E11D2E)] px-4 py-3.5 text-center text-sm font-bold text-white active:scale-[0.99]"
        >
          معاينة المنيو المنشور
        </a>
      ) : (
        <Link
          href="/app/select-menu"
          className="block rounded-2xl border border-zinc-200 bg-white px-4 py-3.5 text-center text-sm font-semibold active:scale-[0.99]"
        >
          اختر مطعماً أولاً
        </Link>
      )}

      <Link
        href="/app/select-menu"
        className="block rounded-2xl border border-zinc-200 bg-white px-4 py-3.5 text-center text-sm font-semibold text-zinc-700 active:scale-[0.99]"
      >
        تبديل المطعم
      </Link>
    </div>
  );
}
