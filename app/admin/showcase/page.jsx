"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { ApiError } from "../../../lib/api/errors";
import { resolveAssetUrl } from "../../../lib/api/assetUrl";
import { useI18n } from "../../../lib/i18n/useI18n";
import { ShowcaseMenuPicker } from "../../../components/admin/ShowcaseMenuPicker";
import { StatusBadge } from "../../../components/admin/StatusBadge";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { cn } from "../../../components/ui/cn";

function normalizeEntries(res) {
  const raw = res?.data;
  return Array.isArray(raw) ? raw : [];
}

function formatApiError(err, fallback) {
  if (err instanceof ApiError) {
    const errors = err?.payload?.errors;
    if (errors && typeof errors === "object") {
      const first = Object.values(errors)
        .flat()
        .find((v) => typeof v === "string" && v.trim());
      if (first) return first;
    }
    if (err.message) return err.message;
  }
  return fallback;
}

function menuInitials(name) {
  return (
    String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "—"
  );
}

function EntryLogo({ logoUrl, name }) {
  const [failed, setFailed] = useState(false);
  const resolved = logoUrl ? resolveAssetUrl(logoUrl) : "";

  if (resolved && !failed) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-black/5 bg-mist/40 p-1">
        <img src={resolved} alt="" onError={() => setFailed(true)} className="max-h-full max-w-full object-contain" />
      </div>
    );
  }

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-sm font-bold text-brand">
      {menuInitials(name)}
    </div>
  );
}

function ListSkeleton() {
  return (
    <ul className="space-y-2">
      {[0, 1, 2].map((i) => (
        <li key={i} className="h-20 animate-pulse rounded-xl border border-black/5 bg-mist/30" />
      ))}
    </ul>
  );
}

export default function AdminShowcasePage() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const activeCount = useMemo(() => items.filter((item) => item.is_active).length, [items]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listShowcaseMenus();
      setItems(normalizeEntries(res));
    } catch (e) {
      setError(formatApiError(e, "Error"));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!success) return undefined;
    const timer = window.setTimeout(() => setSuccess(""), 3000);
    return () => window.clearTimeout(timer);
  }, [success]);

  async function addEntry(payload) {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await adminApi.createShowcaseMenu({
        menu_id: payload.menu_id,
        label_ar: payload.label_ar,
        label_en: payload.label_en,
        is_active: true,
      });
      setSuccess(t("admin.showcase.successAdded"));
      await load();
    } catch (e) {
      setError(formatApiError(e, "Error"));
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
      setError(formatApiError(e, "Error"));
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id) {
    if (!id) return;
    if (!window.confirm(t("admin.showcase.deleteConfirm"))) return;
    setBusyId(id);
    setError("");
    try {
      await adminApi.deleteShowcaseMenu(id);
      await load();
    } catch (e) {
      setError(formatApiError(e, "Error"));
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
      setError(formatApiError(e, "Error"));
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("admin.showcase.title")}</h1>
          <p className="mt-1 max-w-2xl text-sm text-graphite">{t("admin.showcase.subtitle")}</p>
          {!loading ? (
            <p className="mt-2 text-xs font-medium text-ash">
              {t("admin.showcase.countSummary", { total: items.length, active: activeCount })}
            </p>
          ) : null}
        </div>
        <Link
          href="/#showcase"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-brand shadow-sm transition hover:border-brand/25 hover:bg-mist/30"
        >
          {t("admin.showcase.viewLanding")}
          <span aria-hidden>↗</span>
        </Link>
      </div>

      {success ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          {success}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-ink">{t("admin.showcase.add")}</h2>
        </CardHeader>
        <CardContent className="pt-0">
          <ShowcaseMenuPicker onAdd={addEntry} saving={saving} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-ink">{t("admin.showcase.listTitle")}</h2>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? <ListSkeleton /> : null}

          {!loading && items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-black/15 bg-mist/20 px-4 py-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-xl text-brand">◎</div>
              <p className="text-sm font-medium text-ink">{t("admin.showcase.empty")}</p>
              <ol className="mx-auto mt-4 max-w-sm space-y-2 text-start text-sm text-graphite">
                <li className="flex gap-2">
                  <span className="font-semibold text-brand">1.</span>
                  {t("admin.showcase.emptyStep1")}
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-brand">2.</span>
                  {t("admin.showcase.emptyStep2")}
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-brand">3.</span>
                  {t("admin.showcase.emptyStep3")}
                </li>
              </ol>
            </div>
          ) : null}

          {!loading && items.length > 0 ? (
            <ul className="space-y-2">
              {items.map((item, index) => {
                const menu = item.menu || {};
                const entitled = menu.owner_entitled !== false;
                return (
                  <li
                    key={item.id}
                    className={cn(
                      "flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3",
                      item.is_active ? "border-black/10" : "border-black/5 opacity-80",
                    )}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mist text-xs font-bold text-ink">
                        {index + 1}
                      </span>
                      <EntryLogo logoUrl={menu.logo_url} name={menu.name || menu.slug} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-semibold text-ink">{menu.name || menu.slug}</span>
                          <span className="rounded-full bg-mist px-2 py-0.5 font-mono text-[11px] text-ash">/{menu.slug}</span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {item.is_active ? (
                            <StatusBadge status="active" label={t("admin.showcase.displayed")} />
                          ) : (
                            <StatusBadge status="default" label={t("admin.showcase.inactive")} />
                          )}
                          {!entitled ? <StatusBadge status="past_due" label={t("admin.showcase.notEntitled")} /> : null}
                        </div>
                        {(item.label_ar || item.label_en) && (
                          <p className="mt-1 text-xs text-ash">
                            {item.label_ar ? `AR: ${item.label_ar}` : null}
                            {item.label_ar && item.label_en ? " · " : null}
                            {item.label_en ? `EN: ${item.label_en}` : null}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={index === 0}
                        onClick={() => moveEntry(index, -1)}
                        aria-label={t("admin.showcase.moveUp")}
                      >
                        ↑
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={index === items.length - 1}
                        onClick={() => moveEntry(index, 1)}
                        aria-label={t("admin.showcase.moveDown")}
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
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
