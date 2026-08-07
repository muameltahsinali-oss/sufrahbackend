"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../store/menuContext";
import { getAuthUser } from "../../../lib/authSession";

export default function RestaurantAppHomePage() {
  const router = useRouter();
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const user = getAuthUser();
  const isCashier = String(user?.role || "").toLowerCase() === "cashier";

  useEffect(() => {
    if (isCashier) router.replace("/app/orders");
  }, [isCashier, router]);

  if (isCashier) return null;

  return (
    <div className="space-y-4">
      <section className="rounded-3xl bg-[color:var(--brand-red,#E11D2E)] p-5 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/80">مرحباً</p>
        <h1 className="mt-1 text-2xl font-bold">{user?.name || "صاحب المطعم"}</h1>
        <p className="mt-2 text-sm text-white/90">
          {activeMenu?.name ? `المطعم النشط: ${activeMenu.name}` : "اختر مطعماً للبدء"}
        </p>
      </section>

      <div className="grid gap-3">
        <Link href="/app/orders" className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-bold text-zinc-900">الطلبات المباشرة</p>
          <p className="mt-1 text-xs text-zinc-500">متابعة وتنفيذ طلبات الصالة والتوصيل</p>
        </Link>
        <Link href="/app/menu" className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-bold text-zinc-900">المنيو</p>
          <p className="mt-1 text-xs text-zinc-500">مراجعة الأصناف والتوفر</p>
        </Link>
        <Link href="/app/select-menu" className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-bold text-zinc-900">تبديل المطعم</p>
          <p className="mt-1 text-xs text-zinc-500">إن كان لديك أكثر من قائمة</p>
        </Link>
      </div>
    </div>
  );
}
