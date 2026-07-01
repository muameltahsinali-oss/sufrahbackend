"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { cn } from "../../../components/ui/cn";

function normalizeEntries(res) {
  const raw = res?.data;
  return Array.isArray(raw) ? raw : [];
}

export default function AdminShowcasePage() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [slug, setSlug] = useState("");
  const [labelAr, setLabelAr] = useState("");
  const [labelEn, setLabelEn] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listShowcaseMenus();
      setItems(normalizeEntries(res));
    } catch (e) {
      setError(e?.message || "Error");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function addEntry(e) {
    e.preventDefault();
    const trimmedSlug = slug.trim();
    if (!trimmedSlug) return;
    setSaving(true);
    setError("");
    try {
      await adminApi.createShowcaseMenu({
        slug: trimmedSlug,
        label_ar: labelAr.trim() || null,
        label_en: labelEn.trim() || null,
        is_active: true,
      });
      setSlug("");
      setLabelAr("");
      setLabelEn("");
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(item) {
    if (!item?.id) return;
    setBusyId(item.id);
    setError("");
    try {
      await adminApi.updateShowcaseMenu(item.id, { is_active: !item.is_active });
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id) {
    if (!id) return;
    setBusyId(id);
    setError("");
    try {
      await adminApi.deleteShowcaseMenu(id);
      await load();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setBusyId(null);
    }
  }

  async function moveEntry(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setItems(next);
    setError("");
    try {
      await adminApi.reorderShowcaseMenus({ ids: next.map((row) => row.id) });
      await load();
    } catch (e) {
      setError(e?.message || "Error");
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.showcase.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.showcase.subtitle")}</p>
      </div>

      <form onSubmit={addEntry} className="space-y-3 rounded-xl border border-black/10 bg-mist/30 p-4">
        <div className="text-sm font-semibold text-ink">{t("admin.showcase.add")}</div>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder={t("admin.showcase.slugPlaceholder")}
          className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm"
          required
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={labelAr}
            onChange={(e) => setLabelAr(e.target.value)}
            placeholder={t("admin.showcase.labelAr")}
            className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm"
          />
          <input
            value={labelEn}
            onChange={(e) => setLabelEn(e.target.value)}
            placeholder={t("admin.showcase.labelEn")}
            className="h-10 w-full rounded-xl border border-black/10 px-3 text-sm"
          />
        </div>
        <p className="text-xs text-ash">{t("admin.showcase.addHint")}</p>
        <Button type="submit" loading={saving}>
          {t("admin.showcase.addButton")}
        </Button>
      </form>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          {t("admin.api.missing")} — {error}
        </div>
      ) : null}

      {loading ? <p className="text-sm text-graphite">{t("admin.fetch.loading")}</p> : null}

      {!loading && items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-black/15 bg-mist/30 px-4 py-8 text-center text-sm text-graphite">
          {t("admin.showcase.empty")}
        </p>
      ) : null}

      <ul className="space-y-2">
        {items.map((item, index) => {
          const menu = item.menu || {};
          const entitled = menu.owner_entitled !== false;
          return (
            <li
              key={item.id}
              className={cn(
                "flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 text-sm",
                item.is_active ? "border-black/10" : "border-black/5 opacity-70",
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-ink">{menu.name || menu.slug}</span>
                  <span className="rounded-full bg-mist px-2 py-0.5 text-[11px] font-mono text-ash">/{menu.slug}</span>
                  {!entitled ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                      {t("admin.showcase.notEntitled")}
                    </span>
                  ) : null}
                  {!item.is_active ? (
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                      {t("admin.showcase.inactive")}
                    </span>
                  ) : null}
                </div>
                {(item.label_ar || item.label_en) && (
                  <p className="mt-1 text-xs text-ash">
                    {item.label_ar ? `AR: ${item.label_ar}` : null}
                    {item.label_ar && item.label_en ? " · " : null}
                    {item.label_en ? `EN: ${item.label_en}` : null}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="secondary" size="sm" disabled={index === 0} onClick={() => moveEntry(index, -1)}>
                  ↑
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={index === items.length - 1}
                  onClick={() => moveEntry(index, 1)}
                >
                  ↓
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  loading={busyId === item.id}
                  onClick={() => toggleActive(item)}
                >
                  {item.is_active ? t("admin.showcase.deactivate") : t("admin.showcase.activate")}
                </Button>
                {menu.slug ? (
                  <Link
                    href={`/${menu.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-medium text-brand hover:bg-mist/40"
                  >
                    {t("admin.showcase.preview")}
                  </Link>
                ) : null}
                <Button type="button" variant="danger" size="sm" loading={busyId === item.id} onClick={() => remove(item.id)}>
                  {t("common.delete")}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
