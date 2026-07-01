"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { ApiError } from "../../../lib/api/errors";
import { resolveAssetUrl } from "../../../lib/api/assetUrl";
import { useI18n } from "../../../lib/i18n/useI18n";
import { StatusBadge } from "../../../components/admin/StatusBadge";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { Switch } from "../../../components/ui/Switch";
import { cn } from "../../../components/ui/cn";
import AdminDriveImportPanel from "../../../components/admin/AdminDriveImportPanel";

const TABS = [
  { id: "item", labelKey: "admin.mediaLibrary.tabItems" },
  { id: "category", labelKey: "admin.mediaLibrary.tabCategories" },
  { id: "icon", labelKey: "admin.mediaLibrary.tabIcons" },
];

function formatApiError(err, fallback) {
  if (err instanceof ApiError && err.message) return err.message;
  return fallback;
}

export default function AdminMediaLibraryPage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState("item");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState({
    label_ar: "",
    label_en: "",
    tags: "",
    group_key: "",
    file: null,
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listMediaLibrary({ type: activeTab, q: search.trim() || undefined });
      setItems(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(formatApiError(e, t("admin.api.missing")));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, search, t]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!success) return undefined;
    const timer = window.setTimeout(() => setSuccess(""), 3000);
    return () => window.clearTimeout(timer);
  }, [success]);

  const counts = useMemo(() => items.length, [items]);

  async function onUpload(e) {
    e.preventDefault();
    if (!draft.file || uploading) return;
    setUploading(true);
    setError("");
    setSuccess("");
    try {
      const form = new FormData();
      form.set("type", activeTab);
      form.set("file", draft.file);
      if (draft.label_ar.trim()) form.set("label_ar", draft.label_ar.trim());
      if (draft.label_en.trim()) form.set("label_en", draft.label_en.trim());
      if (draft.tags.trim()) form.set("tags", draft.tags.trim());
      if (draft.group_key.trim()) form.set("group_key", draft.group_key.trim());
      await adminApi.createMediaLibraryEntry(form);
      setDraft({ label_ar: "", label_en: "", tags: "", group_key: "", file: null });
      setSuccess(t("admin.mediaLibrary.uploaded"));
      await load();
    } catch (err) {
      setError(formatApiError(err, t("admin.api.missing")));
    } finally {
      setUploading(false);
    }
  }

  async function toggleActive(entry) {
    try {
      await adminApi.updateMediaLibraryEntry(entry.id, { is_active: !entry.is_active });
      await load();
    } catch (err) {
      setError(formatApiError(err, t("admin.api.missing")));
    }
  }

  async function onDelete(entry) {
    if (!window.confirm(t("admin.mediaLibrary.deleteConfirm"))) return;
    try {
      await adminApi.deleteMediaLibraryEntry(entry.id);
      await load();
    } catch (err) {
      setError(formatApiError(err, t("admin.api.missing")));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("admin.mediaLibrary.title")}</h1>
          <p className="mt-1 max-w-2xl text-sm text-graphite">{t("admin.mediaLibrary.subtitle")}</p>
        </div>
        <Button type="button" variant="secondary" onClick={() => load()} loading={loading}>
          {t("admin.common.refresh")}
        </Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}
      {success ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{success}</div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "rounded-xl border px-4 py-2 text-sm font-medium transition",
              activeTab === tab.id
                ? "border-brand/30 bg-brand/10 text-brand"
                : "border-black/10 bg-white text-graphite hover:border-black/15",
            )}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-ink">{t("admin.mediaLibrary.upload")}</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={onUpload} className="grid gap-3 sm:grid-cols-2">
            <FloatingInput
              label={t("admin.mediaLibrary.labelAr")}
              value={draft.label_ar}
              onChange={(e) => setDraft((d) => ({ ...d, label_ar: e.target.value }))}
            />
            <FloatingInput
              label={t("admin.mediaLibrary.labelEn")}
              value={draft.label_en}
              onChange={(e) => setDraft((d) => ({ ...d, label_en: e.target.value }))}
            />
            <FloatingInput
              label={t("admin.mediaLibrary.tags")}
              value={draft.tags}
              onChange={(e) => setDraft((d) => ({ ...d, tags: e.target.value }))}
            />
            <FloatingInput
              label={t("admin.mediaLibrary.groupKey")}
              value={draft.group_key}
              onChange={(e) => setDraft((d) => ({ ...d, group_key: e.target.value }))}
            />
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setDraft((d) => ({ ...d, file: e.target.files?.[0] ?? null }))}
              />
              <Button type="submit" loading={uploading} disabled={!draft.file}>
                {t("admin.mediaLibrary.upload")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-ink">{t("admin.mediaLibrary.drive.title")}</h2>
          <p className="mt-1 text-xs text-ash">{t("admin.mediaLibrary.drive.subtitle")}</p>
        </CardHeader>
        <CardContent>
          <AdminDriveImportPanel
            defaultType={activeTab}
            onImported={(data) => {
              const count = data?.summary?.created_count ?? 0;
              setSuccess(t("admin.mediaLibrary.drive.reportCreated", { count }));
              void load();
            }}
          />
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <FloatingInput
          label={t("mediaLibrary.search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-[220px] flex-1"
        />
        <span className="text-sm text-ash">{counts}</span>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-xl bg-mist/50" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-ash">{t("admin.mediaLibrary.empty")}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((entry) => {
            const label = entry.label_ar || entry.label_en || `#${entry.id}`;
            const src = resolveAssetUrl(entry.image_path || entry.image_url);
            return (
              <div
                key={entry.id}
                className={cn(
                  "overflow-hidden rounded-xl border bg-white",
                  entry.is_active ? "border-black/8" : "border-black/5 opacity-70",
                )}
              >
                <div className="aspect-square bg-mist/30 p-2">
                  {src ? (
                    <img src={src} alt="" className="h-full w-full rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-ash">—</div>
                  )}
                </div>
                <div className="space-y-2 p-3">
                  <p className="truncate text-sm font-medium text-ink">{label}</p>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge
                      status={entry.is_active ? "active" : "default"}
                      label={entry.is_active ? t("admin.mediaLibrary.active") : t("admin.mediaLibrary.inactive")}
                    />
                    <Switch
                      checked={Boolean(entry.is_active)}
                      onChange={() => toggleActive(entry)}
                      label={label}
                    />
                  </div>
                  <Button type="button" variant="secondary" className="w-full" onClick={() => onDelete(entry)}>
                    {t("admin.mediaLibrary.delete")}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
