"use client";

import { useCallback, useEffect, useState } from "react";
import { ayanAdminApi } from "../../../../features/admin/ayan.api";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { Button } from "../../../../components/ui/Button";

const AUDIENCE_OPTIONS = ["owner", "tenant", "mall", "cashier"];

export default function AdminAyanKnowledgePage() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    body: "",
    locale: "ar",
    audiences: ["owner"],
    sort_order: 0,
    is_published: true,
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await ayanAdminApi.listKnowledge();
      setItems(Array.isArray(res?.data) ? res.data : []);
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

  async function createArticle(e) {
    e.preventDefault();
    if (!draft.title.trim() || !draft.body.trim()) return;
    setSaving(true);
    setError("");
    try {
      await ayanAdminApi.createKnowledge({
        ...draft,
        title: draft.title.trim(),
        body: draft.body.trim(),
      });
      setDraft((d) => ({ ...d, title: "", body: "" }));
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(article) {
    try {
      await ayanAdminApi.updateKnowledge(article.id, {
        is_published: !article.is_published,
      });
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    }
  }

  async function remove(id) {
    try {
      await ayanAdminApi.deleteKnowledge(id);
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.ayan.knowledge.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.ayan.knowledge.subtitle")}</p>
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <form onSubmit={createArticle} className="space-y-3 rounded-xl border border-black/10 bg-mist/30 p-4">
        <div className="text-sm font-semibold text-ink">{t("admin.ayan.knowledge.create")}</div>
        <input
          value={draft.title}
          onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
          placeholder={t("admin.ayan.knowledge.fieldTitle")}
          className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm"
        />
        <textarea
          value={draft.body}
          onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
          placeholder={t("admin.ayan.knowledge.fieldBody")}
          rows={4}
          className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          <select
            value={draft.locale}
            onChange={(e) => setDraft((d) => ({ ...d, locale: e.target.value }))}
            className="rounded-lg border border-black/10 px-2 py-1 text-sm"
          >
            <option value="ar">ar</option>
            <option value="en">en</option>
          </select>
          {AUDIENCE_OPTIONS.map((aud) => (
            <label key={aud} className="flex items-center gap-1 text-xs">
              <input
                type="checkbox"
                checked={draft.audiences.includes(aud)}
                onChange={(e) => {
                  setDraft((d) => ({
                    ...d,
                    audiences: e.target.checked
                      ? [...d.audiences, aud]
                      : d.audiences.filter((a) => a !== aud),
                  }));
                }}
              />
              {aud}
            </label>
          ))}
        </div>
        <Button type="submit" disabled={saving}>
          {saving ? t("common.loading") : t("common.create")}
        </Button>
      </form>

      <div className="space-y-2">
        {loading ? (
          <p className="text-sm text-graphite">{t("common.loading")}</p>
        ) : (
          items.map((article) => (
            <div key={article.id} className="rounded-xl border border-black/10 p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{article.title}</p>
                  <p className="text-xs text-graphite">
                    {article.locale} · {(article.audiences || []).join(", ")}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => togglePublish(article)}>
                    {article.is_published ? t("admin.ayan.unpublish") : t("admin.ayan.publish")}
                  </Button>
                  <Button variant="ghost" onClick={() => remove(article.id)}>
                    {t("common.delete")}
                  </Button>
                </div>
              </div>
              <p className="mt-2 text-graphite line-clamp-3">{article.body}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
