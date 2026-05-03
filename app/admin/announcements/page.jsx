"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

export default function AdminAnnouncementsPage() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listAnnouncements();
      const raw = res?.data;
      const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
      setItems(list);
    } catch (e) {
      setError(e?.message || "Error");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function createOne(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError("");
    try {
      await adminApi.createAnnouncement({
        title: title.trim(),
        body: body.trim() || null,
        is_active: true,
        starts_at: new Date().toISOString(),
      });
      setTitle("");
      setBody("");
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!id) return;
    setError("");
    try {
      await adminApi.deleteAnnouncement(id);
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.announcements.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.announcements.subtitle")}</p>
      </div>

      <form onSubmit={createOne} className="space-y-3 rounded-xl border border-black/10 bg-mist/30 p-4">
        <div className="text-sm font-semibold text-ink">{t("admin.announcements.create")}</div>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("admin.announcements.fieldTitle")}
          className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm"
          required
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t("admin.announcements.fieldBody")}
          rows={3}
          className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm"
        />
        <Button type="submit" loading={saving}>
          {t("common.save")}
        </Button>
      </form>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">{t("admin.api.missing")} — {error}</div>
      ) : null}

      {loading ? <p className="text-sm text-graphite">{t("admin.fetch.loading")}</p> : null}

      {!loading && items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-black/15 bg-mist/30 px-4 py-8 text-center text-sm text-graphite">
          {t("admin.announcements.empty")}
        </p>
      ) : null}

      <ul className="space-y-2">
        {items.map((a) => (
          <li key={a.id} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">
            <div>
              <div className="font-semibold text-ink">{a.title}</div>
              <div className="mt-1 text-graphite">{a.body}</div>
            </div>
            <Button type="button" variant="danger" size="sm" onClick={() => remove(a.id)}>
              {t("common.delete")}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
