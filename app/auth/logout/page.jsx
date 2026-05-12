"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../lib/api";
import { clearAuthSession, getAuthUser } from "../../../lib/authSession";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function AuthLogoutPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function doLogout() {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const authUser = getAuthUser();
      const nextAfterLogout = authUser?.role === "platform_admin" ? "/auth/admin-login" : "/auth/login";
      await api.post("/auth/logout", {}, { skipAuth: false }).catch(() => null);
      clearAuthSession();
      router.replace(nextAfterLogout);
      router.refresh();
    } catch (err) {
      setError(err?.message || t("auth.logout.fail"));
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl items-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <h1 className="text-2xl font-semibold text-white">{t("auth.logout.title")}</h1>
        <p className="mt-2 text-sm text-zinc-300">{t("auth.logout.sub")}</p>
        {error ? <div className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">{error}</div> : null}
        <div className="mt-6 flex gap-2">
          <button onClick={doLogout} disabled={loading} className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100 disabled:opacity-60">
            {loading ? t("auth.logout.loading") : t("auth.logout.title")}
          </button>
          <button
            onClick={() => {
              const role = getAuthUser()?.role;
              if (role === "platform_admin") return router.push("/admin");
              if (role === "sales_rep") return router.push("/rep");
              return router.push("/dashboard");
            }}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/20 px-4 text-sm font-semibold text-white/90 transition hover:bg-white/10"
          >
            {t("common.cancel")}
          </button>
        </div>
      </div>
    </div>
  );
}
