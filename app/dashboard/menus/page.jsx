"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../store/menuContext";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { Skeleton } from "../../../components/ui/Skeleton";
import { useI18n } from "../../../lib/i18n/useI18n";
import { menuApi } from "../../../features/menu/menu.api";
import { isAuthenticated } from "../../../lib/auth";
import MenuPhotoAiLauncher from "../../../components/dashboard/MenuPhotoAiLauncher";

function StatPill({ label, value }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/70 bg-white px-3 py-1 text-xs text-zinc-700">
      <span className="text-zinc-500">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

export default function DashboardMenusPage() {
  const router = useRouter();
  const { t } = useI18n();
  const hydrate = useMenuContext((s) => s.hydrate);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menus, setMenus] = useState([]);

  const loadMenus = useCallback(async () => {
    if (!isAuthenticated()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const json = await menuApi.listMenus();
      setMenus(Array.isArray(json?.data) ? json.data : []);
    } catch (e) {
      setError(e?.message || t("common.err.loadMenus"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    void loadMenus();
  }, [loadMenus]);

  const sortedMenus = useMemo(
    () => [...menus].sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""))),
    [menus],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">{t("dash.home.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600">{t("dash.home.subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MenuPhotoAiLauncher onCreated={() => void loadMenus()} />
          <Button type="button" variant="secondary" onClick={() => void loadMenus()} disabled={loading}>
            {t("common.refresh")}
          </Button>
          <Button type="button" onClick={() => router.push("/dashboard/create")}>
            {t("dash.nav.createMenu")}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      ) : null}

      {!loading && sortedMenus.length === 0 ? (
        <Card className="overflow-hidden">
          <CardContent className="p-6">
            <div className="text-sm font-semibold text-zinc-900">{t("gate.noMenus.title")}</div>
            <div className="mt-1 text-sm text-zinc-600">{t("gate.noMenus.desc")}</div>
            <div className="mt-4">
              <Button onClick={() => router.push("/dashboard/create")}>{t("gate.noMenus.cta")}</Button>
              <MenuPhotoAiLauncher className="mt-2" onCreated={() => void loadMenus()} />
            </div>
          </CardContent>
        </Card>
      ) : null}

      {!loading && sortedMenus.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedMenus.map((menu) => (
            <Card key={menu.id} className="group overflow-hidden">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-base font-semibold text-zinc-900">{menu.name}</div>
                    <div className="mt-1 truncate text-sm text-zinc-600">/{menu.slug || "—"}</div>
                  </div>
                  <div className="grid h-10 w-10 place-items-center rounded-2xl bg-zinc-900 text-white shadow-sm">M</div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <StatPill label={t("common.orders")} value={Number(menu.orders_count ?? 0)} />
                  <StatPill label={t("common.mode")} value={menu.mode || "online"} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setActiveMenu(menu);
                      router.push("/dashboard/menu");
                    }}
                  >
                    {t("common.open")}
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => router.push("/dashboard/menu/settings")}>
                    {t("common.edit")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}

