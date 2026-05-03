"use client";

import { useEffect, useState } from "react";
import { adminApi } from "../../../../features/admin/admin.api";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { Button } from "../../../../components/ui/Button";
import { DataTable } from "../../../../components/admin/DataTable";
import { StatusBadge } from "../../../../components/admin/StatusBadge";
import { formatAdminMinorUnits } from "../../../../lib/currencyFormat";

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
  });

  async function load() {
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
  }

  useEffect(() => {
    void load();
  }, []);

  async function onCreate(e) {
    e.preventDefault();
    setCreating(true);
    setError("");
    try {
      const priceMajor = Number(form.price);
      if (!form.name.trim() || !form.slug.trim() || Number.isNaN(priceMajor)) return;
      await adminApi.createPlan({
        name: form.name.trim(),
        slug: form.slug.trim().toLowerCase().replace(/\s+/g, "-"),
        price_cents: Math.round(priceMajor * 100),
        currency: "IQD",
        interval: form.interval,
        is_active: true,
      });
      setForm({ name: "", slug: "", price: "", interval: "monthly" });
      await load();
    } catch (err) {
      setError(err?.message || "Error");
    } finally {
      setCreating(false);
    }
  }

  function formatMoney(cents) {
    return formatAdminMinorUnits(cents, "IQD", locale === "ar" ? "ar" : "en");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.plans.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.plans.subtitle")}</p>
      </div>

      <form onSubmit={onCreate} className="space-y-3 rounded-xl border border-black/5 bg-mist/30 p-4">
        <h2 className="text-sm font-semibold text-ink">{t("admin.plans.create")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
        getRowKey={(r) => r.id}
        rows={plans}
        columns={[
          { key: "name", header: t("admin.plans.col.name") },
          { key: "slug", header: "Slug" },
          {
            key: "price_cents",
            header: t("admin.plans.col.price"),
            cell: (r) => formatMoney(r.price_cents),
          },
          {
            key: "interval",
            header: t("admin.plans.col.interval"),
            cell: (r) => (r.interval === "yearly" ? t("admin.plans.interval.yearly") : t("admin.plans.interval.monthly")),
          },
          {
            key: "is_active",
            header: t("admin.plans.col.active"),
            cell: (r) => <StatusBadge status={r.is_active ? "active" : "canceled"} label={r.is_active ? t("common.yes") : t("common.no")} />,
          },
        ]}
      />
    </div>
  );
}
