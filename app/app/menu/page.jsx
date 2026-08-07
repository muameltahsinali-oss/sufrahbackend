"use client";

import Link from "next/link";
import { useMenuContext } from "../../../store/menuContext";

export default function RestaurantAppMenuPage() {
  const activeMenu = useMenuContext((s) => s.activeMenu);

  return (
    <div className="space-y-4 py-2">
      <h1 className="text-xl font-bold text-zinc-900">المنيو</h1>
      <p className="text-sm text-zinc-500">
        إدارة المحتوى التفصيلية متاحة من لوحة الويب. من التطبيق يمكنك فتح القائمة العامة بسرعة.
      </p>
      {activeMenu?.slug ? (
        <Link
          href={`/${activeMenu.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-2xl bg-[color:var(--brand-red,#E11D2E)] px-4 py-3 text-center text-sm font-bold text-white"
        >
          معاينة منيو {activeMenu.name || ""}
        </Link>
      ) : (
        <Link href="/app/select-menu" className="block rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-center text-sm font-semibold">
          اختر مطعماً أولاً
        </Link>
      )}
      <Link href="/dashboard/menu/content" className="block rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-center text-sm font-semibold text-zinc-700">
        فتح محرر المحتوى (ويب)
      </Link>
    </div>
  );
}
