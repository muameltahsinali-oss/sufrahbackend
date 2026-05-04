"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../../../features/admin/admin.api";
import { ApiError } from "../../../../lib/api/errors";
import { formatAdminMinorUnits } from "../../../../lib/currencyFormat";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { Button } from "../../../../components/ui/Button";
import { DataTable } from "../../../../components/admin/DataTable";
import { Modal } from "../../../../components/ui/Modal";
import { StatusBadge } from "../../../../components/admin/StatusBadge";

const CURRENCIES = ["IQD", "SAR", "USD"];

/**
 * @param {Record<string, unknown> | null | undefined} prev
 * @param {string} menusRaw
 */
function metadataWithMenus(prev, menusRaw) {
  const trimmed = String(menusRaw || "").trim();
  const n = trimmed === "" ? null : Number(trimmed);
  const base = prev && typeof prev === "object" && !Array.isArray(prev) ? { ...prev } : {};
  const features =
    base.features && typeof base.features === "object" && !Array.isArray(base.features)
      ? { ...base.features }
      : {};
  if (n === null || Number.isNaN(n) || n < 0) {
    delete features.menus;
  } else {
    features.menus = Math.floor(n);
  }
  if (Object.keys(features).length === 0) {
    delete base.features;
  } else {
    base.features = features;
  }
  return Object.keys(base).length > 0 ? base : null;
}

/**
 * @param {unknown} metadata
 */
function menusFromMetadata(metadata) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return "";
  const f = metadata.features;
  if (!f || typeof f !== "object" || Array.isArray(f)) return "";
  const m = f.menus;
  return typeof m === "number" && Number.isFinite(m) ? String(m) : "";
}

/** @param {(key: string, vars?: Record<string, string | number>) => string} t */
function formatErr(err, t) {
  if (err instanceof ApiError && err.status === 409) {
    return t("admin.plans.deleteBlocked");
  }
  return err?.message || "Error";
}

export default function AdminPlansPage() {
  const { t, locale } = useI18n();
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    price: "",
    interval: "monthly",
    currency: "IQD",
    maxMenus: "",
  });

  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    slug: "",
    price: "",
    interval: "monthly",
    currency: "IQD",
    maxMenus: "",
    is_active: true,
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listPlans();
      const list = res?.data;
      setPlans(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e?.message || "Error");
      setPlans([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onCreate(e) {
    e.preventDefault();
    setCreating(true);
    setError("");
    try {
      const priceMajor = Number(form.price);
      if (!form.name.trim() || !form.slug.trim() || Number.isNaN(priceMajor)) return;
      const meta = metadataWithMenus(null, form.maxMenus);
      await adminApi.createPlan({
        name: form.name.trim(),
        slug: form.slug.trim().toLowerCase().replace(/\s+/g, "-"),
        price_cents: Math.round(priceMajor * 100),
        currency: form.currency,
        interval: form.interval,
        is_active: true,
        metadata: meta ?? undefined,
      });
      setForm({ name: "", slug: "", price: "", interval: "monthly", currency: "IQD", maxMenus: "" });
      await load();
    } catch (err) {
      setError(formatErr(err, t));
    } finally {
      setCreating(false);
    }
  }

  function openEdit(row) {
    setEditing(row);
    const major = (Number(row.price_cents) / 100).toFixed(2);
    setEditForm({
      name: row.name || "",
      slug: row.slug || "",
      price: major,
      interval: row.interval === "yearly" ? "yearly" : "monthly",
      currency: row.currency || "IQD",
      maxMenus: menusFromMetadata(row.metadata),
      is_active: !!row.is_active,
    });
    setEditOpen(true);
  }

  async function onSaveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    setError("");
    try {
      const priceMajor = Number(editForm.price);
      if (!editForm.name.trim() || !editForm.slug.trim() || Number.isNaN(priceMajor)) return;
      const meta = metadataWithMenus(editing.metadata, editForm.maxMenus);
      await adminApi.updatePlan(editing.id, {
        name: editForm.name.trim(),
        slug: editForm.slug.trim().toLowerCase().replace(/\s+/g, "-"),
        price_cents: Math.round(priceMajor * 100),
        currency: editForm.currency,
        interval: editForm.interval,
        is_active: editForm.is_active,
        metadata: meta,
      });
      setEditOpen(false);
      setEditing(null);
      await load();
    } catch (err) {
      setError(formatErr(err, t));
    } finally {
      setSavingEdit(false);
    }
  }

  async function toggleActive(row) {
    setBusyId(row.id);
    setError("");
    try {
      await adminApi.updatePlan(row.id, { is_active: !row.is_active });
      await load();
    } catch (err) {
      setError(formatErr(err, t));
    } finally {
      setBusyId(null);
    }
  }

  async function removePlan(row) {
    const ok =
      typeof window !== "undefined"
        ? window.confirm(t("admin.plans.deleteConfirm", { name: row.name || row.slug }))
        : false;
    if (!ok) return;
    setBusyId(row.id);
    setError("");
    try {
      await adminApi.deletePlan(row.id);
      await load();
    } catch (err) {
      setError(formatErr(err, t));
    } finally {
      setBusyId(null);
    }
  }

  function formatMoney(cents, currency) {
    return formatAdminMinorUnits(cents, currency, locale === "ar" ? "ar" : "en");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.plans.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.plans.subtitle")}</p>
      </div>

      <form onSubmit={onCreate} className="space-y-3 rounded-xl border border-black/5 bg-mist/30 p-4">
        <h2 className="text-sm font-semibold text-ink">{t("admin.plans.create")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.plans.form.name")}</span>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="h-10 rounded-xl border border-black/10 px-3"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.plans.form.slug")}</span>
            <input
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              className="h-10 rounded-xl border border-black/10 px-3"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.plans.form.price")}</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className="h-10 rounded-xl border border-black/10 px-3"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.plans.form.currency")}</span>
            <select
              value={form.currency}
              onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
              className="h-10 rounded-xl border border-black/10 px-3"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.plans.form.interval")}</span>
            <select
              value={form.interval}
              onChange={(e) => setForm((f) => ({ ...f, interval: e.target.value }))}
              className="h-10 rounded-xl border border-black/10 px-3"
            >
              <option value="monthly">{t("admin.plans.interval.monthly")}</option>
              <option value="yearly">{t("admin.plans.interval.yearly")}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.plans.form.maxMenus")}</span>
            <input
              type="number"
              min="0"
              value={form.maxMenus}
              onChange={(e) => setForm((f) => ({ ...f, maxMenus: e.target.value }))}
              placeholder="—"
              className="h-10 rounded-xl border border-black/10 px-3"
            />
          </label>
        </div>
        <Button type="submit" loading={creating}>
          {t("admin.plans.submit")}
        </Button>
      </form>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      <DataTable
        loading={loading}
        emptyLabel={t("admin.plans.empty")}
        emptyHint={t("admin.plans.emptyHint")}
        getRowKey={(r) => r.id}
        rows={plans}
        columns={[
          { key: "name", header: t("admin.plans.col.name") },
          { key: "slug", header: "Slug" },
          {
            key: "price_cents",
            header: t("admin.plans.col.price"),
            cell: (r) => formatMoney(r.price_cents, r.currency),
          },
          {
            key: "currency",
            header: t("admin.plans.col.currency"),
            cell: (r) => r.currency || "—",
          },
          {
            key: "interval",
            header: t("admin.plans.col.interval"),
            cell: (r) =>
              r.interval === "yearly" ? t("admin.plans.interval.yearly") : t("admin.plans.interval.monthly"),
          },
          {
            key: "subscriptions_count",
            header: t("admin.plans.col.subscriptions"),
            cell: (r) => {
              const n = Number(r.subscriptions_count) || 0;
              return (
                <Link
                  href={`/admin/subscriptions?plan_id=${encodeURIComponent(String(r.id))}`}
                  className="font-medium text-ink underline decoration-black/20 underline-offset-2 hover:decoration-ink"
                >
                  {n}
                </Link>
              );
            },
          },
          {
            key: "is_active",
            header: t("admin.plans.col.active"),
            cell: (r) => (
              <StatusBadge status={r.is_active ? "active" : "canceled"} label={r.is_active ? t("common.yes") : t("common.no")} />
            ),
          },
          {
            key: "actions",
            header: t("admin.plans.col.actions"),
            className: "whitespace-nowrap",
            cell: (r) => (
              <div className="flex flex-wrap items-center gap-1.5">
                <Button type="button" size="sm" variant="secondary" onClick={() => openEdit(r)} disabled={busyId === r.id}>
                  {t("admin.plans.edit")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  loading={busyId === r.id}
                  onClick={() => toggleActive(r)}
                  disabled={busyId === r.id}
                >
                  {r.is_active ? t("admin.plans.deactivate") : t("admin.plans.activate")}
                </Button>
                <Button type="button" size="sm" variant="danger" onClick={() => removePlan(r)} disabled={busyId === r.id}>
                  {t("common.delete")}
                </Button>
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={editOpen}
        title={t("admin.plans.editTitle")}
        description={t("admin.plans.editSubtitle")}
        onClose={() => {
          setEditOpen(false);
          setEditing(null);
        }}
      >
        <form onSubmit={onSaveEdit} className="space-y-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.plans.form.name")}</span>
            <input
              value={editForm.name}
              onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
              className="h-10 w-full rounded-xl border border-black/10 px-3"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-graphite">{t("admin.plans.form.slug")}</span>
            <input
              value={editForm.slug}
              onChange={(e) => setEditForm((f) => ({ ...f, slug: e.target.value }))}
              className="h-10 w-full rounded-xl border border-black/10 px-3"
              required
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-graphite">{t("admin.plans.form.price")}</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={editForm.price}
                onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))}
                className="h-10 rounded-xl border border-black/10 px-3"
                required
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-graphite">{t("admin.plans.form.currency")}</span>
              <select
                value={editForm.currency}
                onChange={(e) => setEditForm((f) => ({ ...f, currency: e.target.value }))}
                className="h-10 rounded-xl border border-black/10 px-3"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-graphite">{t("admin.plans.form.interval")}</span>
              <select
                value={editForm.interval}
                onChange={(e) => setEditForm((f) => ({ ...f, interval: e.target.value }))}
                className="h-10 rounded-xl border border-black/10 px-3"
              >
                <option value="monthly">{t("admin.plans.interval.monthly")}</option>
                <option value="yearly">{t("admin.plans.interval.yearly")}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-graphite">{t("admin.plans.form.maxMenus")}</span>
              <input
                type="number"
                min="0"
                value={editForm.maxMenus}
                onChange={(e) => setEditForm((f) => ({ ...f, maxMenus: e.target.value }))}
                className="h-10 rounded-xl border border-black/10 px-3"
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={editForm.is_active}
              onChange={(e) => setEditForm((f) => ({ ...f, is_active: e.target.checked }))}
              className="h-4 w-4 rounded border-black/20"
            />
            <span className="text-ink">{t("admin.plans.form.active")}</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={savingEdit}>
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
