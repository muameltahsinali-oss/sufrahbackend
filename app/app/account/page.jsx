"use client";

import { useRouter } from "next/navigation";
import { setToken } from "../../../lib/auth";
import { clearAuthSession, getAuthUser } from "../../../lib/authSession";
import { useMenuContext } from "../../../store/menuContext";
import { getClientAppMeta } from "../../../lib/native/appVersion";

export default function RestaurantAppAccountPage() {
  const router = useRouter();
  const clearActiveMenu = useMenuContext((s) => s.clearActiveMenu);
  const user = getAuthUser();
  const meta = getClientAppMeta();

  return (
    <div className="space-y-4 py-2">
      <h1 className="text-xl font-bold text-zinc-900">حسابي</h1>
      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-zinc-900">{user?.name || "—"}</p>
        <p className="mt-1 text-xs text-zinc-500" dir="ltr">
          {user?.phone || user?.email || ""}
        </p>
        <p className="mt-2 text-xs font-bold uppercase tracking-wide text-brand">{user?.role || ""}</p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-xs text-zinc-500 shadow-sm">
        <p>
          الإصدار: {meta.appVersion} ({meta.buildNumber})
        </p>
        <p className="mt-1">المنصة: {meta.platform}</p>
      </div>

      <button
        type="button"
        className="w-full rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700"
        onClick={() => {
          setToken("");
          clearAuthSession();
          clearActiveMenu();
          router.replace("/app/login");
        }}
      >
        تسجيل الخروج
      </button>
    </div>
  );
}
