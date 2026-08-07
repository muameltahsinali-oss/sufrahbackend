"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { menuApi } from "../../../features/menu/menu.api";
import { useMenuContext } from "../../../store/menuContext";
import { getAuthUser } from "../../../lib/authSession";
import { restaurantAppHomeForRole } from "../../../lib/native/restaurantAppAuth";

export default function SelectMenuPage() {
  const router = useRouter();
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const json = await menuApi.listMenus();
        const list = Array.isArray(json?.data) ? json.data : [];
        if (!cancelled) {
          setMenus(list);
          if (list.length === 1) {
            setActiveMenu(list[0]);
            router.replace(restaurantAppHomeForRole(getAuthUser()?.role));
          }
        }
      } catch (e) {
        if (!cancelled) setError(e?.message || "تعذر تحميل المطاعم");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, setActiveMenu]);

  if (loading) {
    return <p className="py-10 text-center text-sm text-zinc-500">جاري تحميل المطاعم…</p>;
  }

  return (
    <div className="space-y-4 py-2">
      <div>
        <h1 className="text-xl font-bold text-zinc-900">اختر المطعم</h1>
        <p className="mt-1 text-sm text-zinc-500">يمكنك التبديل لاحقاً من أعلى الشاشة.</p>
      </div>
      {error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <ul className="space-y-2">
        {menus.map((menu) => (
          <li key={menu.id}>
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-2xl border border-zinc-200 bg-white px-4 py-4 text-start shadow-sm active:scale-[0.99]"
              onClick={() => {
                setActiveMenu(menu);
                router.replace(restaurantAppHomeForRole(getAuthUser()?.role));
              }}
            >
              <span className="font-semibold text-zinc-900">{menu.name || `قائمة #${menu.id}`}</span>
              <span className="text-xs font-bold text-brand">اختيار</span>
            </button>
          </li>
        ))}
      </ul>
      {!menus.length ? (
        <p className="rounded-2xl border border-dashed border-zinc-200 bg-white px-4 py-8 text-center text-sm text-zinc-500">
          لا توجد مطاعم مرتبطة بهذا الحساب بعد. أنشئ قائمة من لوحة الويب أولاً.
        </p>
      ) : null}
    </div>
  );
}
