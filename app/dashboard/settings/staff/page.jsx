"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { Button } from "../../../../components/ui/Button";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { Modal } from "../../../../components/ui/Modal";
import { menuApi } from "../../../../features/menu/menu.api";
import { getAuthUser } from "../../../../lib/authSession";

export default function StaffManagementPage() {
  const authUser = getAuthUser();
  const isCashier = authUser?.role === "cashier";

  const [menus, setMenus] = useState([]);
  const [cashiers, setCashiers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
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
      setError(e?.message || "Failed to load staff data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isCashier) return;
    loadData();
  }, [isCashier, loadData]);

  async function createCashier(e) {
    e.preventDefault();
    setError("");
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
      setError(e2?.message || "Failed to create cashier.");
    }
  }

  async function updateCashierMenus(cashierId, menuIds) {
    setError("");
    try {
      await menuApi.updateCashierMenus(cashierId, { menu_ids: menuIds });
      await loadData();
    } catch (e) {
      setError(e?.message || "Failed to update cashier menus.");
    }
  }

  async function deleteCashier(cashierId) {
    setError("");
    try {
      await menuApi.deleteCashier(cashierId);
      await loadData();
    } catch (e) {
      setError(e?.message || "Failed to delete cashier.");
    }
  }

  if (isCashier) {
    return (
      <Card>
        <CardHeader>
          <h1 className="text-lg font-semibold">Staff Management</h1>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Only owners can manage staff.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Staff Management</h1>
        <Button onClick={() => setCreateOpen(true)}>Create Cashier</Button>
      </div>

      {error ? <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

      {loading ? <p className="text-sm text-zinc-600 dark:text-zinc-300">Loading...</p> : null}

      {!loading && cashiers.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">No cashiers yet.</p>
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
                    <div className="text-sm text-zinc-600 dark:text-zinc-300">{cashier.email}</div>
                  </div>
                  <span className="rounded-full border px-3 py-1 text-xs">Cashier</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-sm font-medium">Assigned menus</div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {menuOptions.map((menu) => {
                      const checked = assignedIds.includes(menu.id);
                      return (
                        <label key={menu.id} className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const nextIds = e.target.checked
                                ? [...assignedIds, menu.id]
                                : assignedIds.filter((id) => id !== menu.id);
                              if (nextIds.length === 0) return;
                              updateCashierMenus(cashier.id, nextIds);
                            }}
                          />
                          {menu.name}
                        </label>
                      );
                    })}
                  </div>
                  <div>
                    <Button variant="danger" onClick={() => deleteCashier(cashier.id)}>
                      Delete Cashier
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Cashier" description="Create a cashier and assign accessible menus.">
        <form onSubmit={createCashier} className="space-y-3">
          <FloatingInput id="cashier-name" label="Name" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
          <FloatingInput id="cashier-email" label="Email" value={draft.email} onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))} />
          <FloatingInput id="cashier-password" type="password" label="Password" value={draft.password} onChange={(e) => setDraft((d) => ({ ...d, password: e.target.value }))} />

          <div className="space-y-2">
            <div className="text-sm font-medium">Menus</div>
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
            <Button type="submit" disabled={!draft.name.trim() || !draft.email.trim() || !draft.password || draft.menuIds.length === 0}>
              Create
            </Button>
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
