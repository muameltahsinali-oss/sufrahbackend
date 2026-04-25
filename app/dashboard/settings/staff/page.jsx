"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { Button } from "../../../../components/ui/Button";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { Modal } from "../../../../components/ui/Modal";
import { menuApi } from "../../../../features/menu/menu.api";
import { getAuthUser } from "../../../../lib/authSession";
import { useI18n } from "../../../../lib/i18n/useI18n";

export default function StaffManagementPage() {
  const { t } = useI18n();
  const authUser = getAuthUser();
  const isCashier = authUser?.role === "cashier";

  const [menus, setMenus] = useState([]);
  const [cashiers, setCashiers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updatingCashierId, setUpdatingCashierId] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [draft, setDraft] = useState({ name: "", email: "", password: "", menuIds: [] });

  const menuOptions = useMemo(() => (menus ?? []).map((m) => ({ id: Number(m.id), name: m.name })), [menus]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [menusRes, cashiersRes] = await Promise.all([menuApi.listMenus(), menuApi.getCashiers()]);
      setMenus(menusRes?.data ?? []);
      setCashiers(cashiersRes?.data ?? []);
    } catch (e) {
      setError(e?.message || t("staff.err.loadData"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (isCashier) return;
    loadData();
  }, [isCashier, loadData]);

  async function createCashier(e) {
    e.preventDefault();
    if (creating) return;
    setError("");
    setCreating(true);
    try {
      await menuApi.createCashier({
        name: draft.name.trim(),
        email: draft.email.trim().toLowerCase(),
        password: draft.password,
        menu_ids: draft.menuIds,
      });
      setCreateOpen(false);
      setDraft({ name: "", email: "", password: "", menuIds: [] });
      await loadData();
    } catch (e2) {
      setError(e2?.message || t("staff.err.createCashier"));
    } finally {
      setCreating(false);
    }
  }

  async function updateCashierMenus(cashierId, menuIds) {
    setError("");
    setUpdatingCashierId(cashierId);
    try {
      await menuApi.updateCashierMenus(cashierId, { menu_ids: menuIds });
      await loadData();
    } catch (e) {
      setError(e?.message || t("staff.err.updateMenus"));
    } finally {
      setUpdatingCashierId(null);
    }
  }

  async function deleteCashier(cashierId) {
    setError("");
    try {
      await menuApi.deleteCashier(cashierId);
      await loadData();
    } catch (e) {
      setError(e?.message || t("staff.err.deleteCashier"));
    }
  }

  if (isCashier) {
    return (
      <Card>
        <CardHeader>
          <h1 className="text-lg font-semibold">{t("staff.title")}</h1>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-zinc-600">{t("staff.ownerOnly")}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("staff.title")}</h1>
        <Button onClick={() => setCreateOpen(true)}>{t("staff.createCashier")}</Button>
      </div>

      {error ? <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

      {loading ? <p className="text-sm text-zinc-600">{t("common.loading")}</p> : null}

      {!loading && cashiers.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-zinc-600">{t("staff.noCashiers")}</p>
          </CardContent>
        </Card>
      ) : null}

      {!loading &&
        cashiers.map((cashier) => {
          const assignedIds = (cashier?.assigned_menus ?? []).map((m) => Number(m.id));
          return (
            <Card key={cashier.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold">{cashier.name}</div>
                    <div className="text-sm text-zinc-600">{cashier.email}</div>
                  </div>
                  <span className="rounded-full border px-3 py-1 text-xs">{t("dash.role.cashier")}</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-sm font-medium">{t("staff.assignedMenus")}</div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {menuOptions.map((menu) => {
                      const checked = assignedIds.includes(menu.id);
                      return (
                        <label key={menu.id} className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={updatingCashierId === cashier.id}
                            onChange={(e) => {
                              const nextIds = e.target.checked
                                ? [...assignedIds, menu.id]
                                : assignedIds.filter((id) => id !== menu.id);
                              updateCashierMenus(cashier.id, nextIds);
                            }}
                          />
                          {menu.name}
                        </label>
                      );
                    })}
                  </div>
                  <div>
                    <Button variant="danger" onClick={() => deleteCashier(cashier.id)} disabled={updatingCashierId === cashier.id}>
                      {t("staff.deleteCashier")}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t("staff.createCashier")}
        description={t("staff.createCashierDesc")}
      >
        <form onSubmit={createCashier} className="space-y-3">
          <FloatingInput id="cashier-name" label={t("common.name")} value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
          <FloatingInput id="cashier-email" label={t("login.email")} value={draft.email} onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))} />
          <FloatingInput id="cashier-password" type="password" label={t("login.password")} value={draft.password} onChange={(e) => setDraft((d) => ({ ...d, password: e.target.value }))} />

          <div className="space-y-2">
            <div className="text-sm font-medium">{t("dash.nav.menus")}</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {menuOptions.map((menu) => {
                const checked = draft.menuIds.includes(menu.id);
                return (
                  <label key={menu.id} className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setDraft((cur) => ({
                          ...cur,
                          menuIds: e.target.checked
                            ? [...cur.menuIds, menu.id]
                            : cur.menuIds.filter((id) => id !== menu.id),
                        }));
                      }}
                    />
                    {menu.name}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" loading={creating} disabled={creating || !draft.name.trim() || !draft.email.trim() || !draft.password || draft.menuIds.length === 0}>
              {t("common.create")}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
              {t("common.cancel")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
