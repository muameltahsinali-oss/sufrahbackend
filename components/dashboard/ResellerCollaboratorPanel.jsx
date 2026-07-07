"use client";

import { useCallback, useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../ui/Button";
import { useToastStore } from "../ui/toastStore";

const PERMISSIONS = ["edit_menu", "edit_items", "edit_prices", "edit_photos"];
const STATUSES = ["active", "suspended", "revoked"];

export default function ResellerCollaboratorPanel({ menuId }) {
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("active");
  const [permissions, setPermissions] = useState([]);

  const load = useCallback(async () => {
    if (!menuId) return;
    setLoading(true);
    try {
      const res = await menuApi.getResellerCollaborator(menuId);
      const row = res?.data;
      if (!row) {
        setVisible(false);
        return;
      }
      setVisible(true);
      setStatus(row.status || "active");
      setPermissions(Array.isArray(row.permissions) ? row.permissions : []);
    } catch {
      setVisible(false);
    } finally {
      setLoading(false);
    }
  }, [menuId]);

  useEffect(() => {
    load();
  }, [load]);

  function togglePermission(key) {
    setPermissions((prev) => (prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]));
  }

  async function save() {
    setSaving(true);
    try {
      await menuApi.updateResellerCollaborator(menuId, { permissions, status });
      pushToast({ title: t("settings.collaborator.saved"), variant: "success" });
      await load();
    } catch (e) {
      pushToast({ title: t("settings.collaborator.error"), message: e?.message, variant: "danger" });
    } finally {
      setSaving(false);
    }
  }

  if (loading || !visible) return null;

  return (
    <section className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-4">
      <h2 className="text-sm font-semibold text-zinc-900">{t("settings.collaborator.title")}</h2>
      <p className="mt-1 text-xs text-zinc-600">{t("settings.collaborator.subtitle")}</p>

      <div className="mt-4 space-y-2">
        {PERMISSIONS.map((key) => (
          <label key={key} className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={permissions.includes(key)}
              onChange={() => togglePermission(key)}
              className="h-4 w-4 rounded border-zinc-300"
            />
            <span>{t(`settings.collaborator.perm.${key}`)}</span>
          </label>
        ))}
      </div>

      <div className="mt-4">
        <label className="text-xs font-semibold text-zinc-600" htmlFor="collab-status">
          {t("settings.collaborator.status")}
        </label>
        <select
          id="collab-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="mt-1 flex h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(`settings.collaborator.status.${s}`)}
            </option>
          ))}
        </select>
      </div>

      <Button type="button" className="mt-4" loading={saving} onClick={save}>
        {t("settings.collaborator.save")}
      </Button>
    </section>
  );
}
