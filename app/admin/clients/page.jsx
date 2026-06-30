"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { filterAssignablePlans, pickPreferredPaidPlanId } from "../../../lib/admin/planPicker";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useAdminUxStore } from "../../../store/adminUxStore";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { DataTable } from "../../../components/admin/DataTable";
import { StatusBadge } from "../../../components/admin/StatusBadge";
import { cn } from "../../../components/ui/cn";
import { clientNeedsAttention, isNewClientRow } from "../../../lib/admin/clientListFilters";

const PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;
const EMPTY_DRAFT = {
  name: "",
  phone: "",
  email: "",
  activate_subscription: false,
  plan_id: "",
};

function normalizePhone(value) {
  const cleaned = String(value || "").trim().replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
}

export default function AdminClientsPage() {
  const { t, locale } = useI18n();
  const taskMode = useAdminUxStore((s) => s.taskMode);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  /** @type {'all'|'attention'|'suspended'|'new'} */
  const [preset, setPreset] = useState("all");
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");
  const [plans, setPlans] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [proSavingId, setProSavingId] = useState(null);

  const proPlanId = useMemo(() => pickPreferredPaidPlanId(plans), [plans]);

  async function fetchClients() {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listClients({ search: search.trim() || undefined });
      const list = res?.data?.data ?? res?.data ?? [];
      setRows(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e?.message || "Error");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchClients();
    (async () => {
      try {
        const planRes = await adminApi.listPlans();
        const list = planRes?.data ?? [];
        setPlans(filterAssignablePlans(Array.isArray(list) ? list : []));
      } catch {
        setPlans([]);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial
  }, []);

  async function createClient(e) {
    if (e?.preventDefault) e.preventDefault();
    if (creating) return;
    setCreating(true);
    setCreateError("");
    setCreateSuccess("");
    try {
      const phone = normalizePhone(draft.phone);
      const payload = {
        name: draft.name.trim(),
        phone,
        activate_subscription: Boolean(draft.activate_subscription),
      };
      const email = draft.email.trim();
      if (email) payload.email = email;
      if (draft.activate_subscription && draft.plan_id) {
        payload.plan_id = Number(draft.plan_id);
      }
      await adminApi.createClient(payload);
      setCreateSuccess(t("admin.clients.create.success"));
      setDraft(EMPTY_DRAFT);
      setShowForm(false);
      await fetchClients();
    } catch (err) {
      setCreateError(err?.message || t("admin.clients.create.error"));
    } finally {
      setCreating(false);
    }
  }

  const normalizedPhone = normalizePhone(draft.phone);
  const formValid =
    draft.name.trim().length >= 2 &&
    PHONE_REGEX.test(normalizedPhone) &&
    (!draft.activate_subscription || Boolean(draft.plan_id));

  const effectivePreset = taskMode ? "attention" : preset;

  const filteredRows = useMemo(() => {
    let r = rows;
    if (effectivePreset === "attention") r = r.filter(clientNeedsAttention);
    else if (effectivePreset === "suspended") r = r.filter((x) => String(x?.status || "").toLowerCase() === "suspended");
    else if (effectivePreset === "new") r = r.filter((x) => isNewClientRow(x));
    return r;
  }, [rows, effectivePreset]);

  async function quickActivatePro(row) {
    const uid = row?.id;
    if (!uid || !proPlanId) {
      setError(t("admin.clients.quickPro.noPlan"));
      return;
    }
    if (String(row?.status || "").toLowerCase() === "suspended") return;
    setProSavingId(uid);
    setError("");
    try {
      await adminApi.assignSubscription({
        user_id: Number(uid),
        plan_id: Number(proPlanId),
        status: "active",
      });
      await fetchClients();
    } catch (e) {
      setError(e?.message || t("admin.clients.quickPro.error"));
    } finally {
      setProSavingId(null);
    }
  }

  async function toggleDisable(row) {
    const id = row?.id;
    if (!id) return;
    const suspended = row.status === "suspended";
    setSavingId(id);
    setError("");
    try {
      await adminApi.patchClient(id, {
        suspended_at: suspended ? null : new Date().toISOString(),
        suspension_reason: suspended ? null : "admin",
      });
      await fetchClients();
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setSavingId(null);
    }
  }

  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(locale === "ar" ? "ar-SA" : "en-SA", { dateStyle: "medium" });
  }

  const presetButtons = /** @type {const} */ ([
    { id: "all", labelKey: "admin.clients.filters.all" },
    { id: "attention", labelKey: "admin.clients.filters.attention" },
    { id: "suspended", labelKey: "admin.clients.filters.suspended" },
    { id: "new", labelKey: "admin.clients.filters.new" },
  ]);

  const emptyHint =
    rows.length > 0 && filteredRows.length === 0 ? t("admin.clients.empty.filteredHint") : undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("admin.clients.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("admin.clients.subtitle")}</p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setShowForm((s) => !s);
            setCreateError("");
            setCreateSuccess("");
          }}
        >
          {showForm ? t("admin.clients.create.close") : t("admin.clients.create.open")}
        </Button>
      </div>

      {showForm ? (
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-ink">{t("admin.clients.create.title")}</h2>
            <p className="mt-1 text-xs text-graphite">{t("admin.clients.create.hint")}</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <form onSubmit={createClient} className="grid gap-3 md:grid-cols-2">
              <FloatingInput
                id="new-client-name"
                label={t("admin.clients.create.name")}
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              />
              <FloatingInput
                id="new-client-phone"
                type="tel"
                inputMode="tel"
                label={t("admin.clients.create.phone")}
                placeholder="+9647xxxxxxxxx"
                value={draft.phone}
                onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
              />
              <FloatingInput
                id="new-client-email"
                type="email"
                label={t("admin.clients.create.email")}
                value={draft.email}
                onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
              />
              <div className="flex flex-col gap-2 rounded-xl border border-black/10 bg-white px-3 py-3">
                <label className="inline-flex items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={draft.activate_subscription}
                    onChange={(e) => setDraft((d) => ({ ...d, activate_subscription: e.target.checked }))}
                  />
                  {t("admin.clients.create.activate")}
                </label>
                {draft.activate_subscription ? (
                  <select
                    value={draft.plan_id}
                    onChange={(e) => setDraft((d) => ({ ...d, plan_id: e.target.value }))}
                    className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm"
                  >
                    <option value="">{t("admin.clients.create.selectPlan")}</option>
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.interval})
                      </option>
                    ))}
                  </select>
                ) : null}
              </div>
              <div className="md:col-span-2 flex flex-wrap items-center gap-2">
                <Button type="submit" loading={creating} disabled={creating || !formValid}>
                  {t("admin.clients.create.submit")}
                </Button>
                <span className="text-xs text-graphite">{t("admin.clients.create.phoneHint")}</span>
              </div>
            </form>

            {createError ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-900">
                {createError}
              </div>
            ) : null}
            {createSuccess ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900">
                {createSuccess}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {taskMode ? (
        <p className="rounded-lg border border-amber-200/80 bg-amber-50/90 px-3 py-2 text-xs text-amber-950">{t("admin.taskMode.banner")}</p>
      ) : null}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("admin.clients.filters.hint")}>
        {presetButtons.map((b) => {
          const active = effectivePreset === b.id;
          const disabled = taskMode && b.id !== "attention";
          return (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={disabled}
              onClick={() => !taskMode && setPreset(b.id)}
              className={cn(
                "min-h-9 rounded-xl border px-3 text-xs font-semibold transition-colors duration-200",
                disabled && "cursor-not-allowed opacity-50",
                active ? "border-ink bg-mist text-ink shadow-sm" : "border-black/10 bg-white text-graphite hover:bg-mist/60",
              )}
            >
              {t(b.labelKey)}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-graphite">{t("admin.clients.filters.hint")}</p>

      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("admin.clients.search")}
          className="h-10 min-w-[200px] flex-1 rounded-xl border border-black/10 px-3 text-sm"
        />
        <Button type="button" variant="secondary" onClick={() => fetchClients()}>
          {t("admin.clients.apply")}
        </Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t("admin.api.missing")} — {error}
        </div>
      ) : null}

      <DataTable
        loading={loading}
        emptyLabel={filteredRows.length === 0 && rows.length > 0 ? t("admin.clients.empty.filtered") : t("admin.clients.empty")}
        emptyHint={emptyHint}
        getRowKey={(r) => r.id}
        rows={filteredRows}
        columns={[
          { key: "name", header: t("admin.clients.col.name") },
          {
            key: "phone",
            header: t("admin.clients.col.phone"),
            cell: (r) =>
              r.phone ? (
                <a href={`tel:${r.phone}`} dir="ltr" className="font-mono text-sm text-ink hover:underline">
                  {r.phone}
                </a>
              ) : (
                "—"
              ),
          },
          {
            key: "status",
            header: t("admin.clients.col.status"),
            cell: (r) => (
              <StatusBadge
                status={r.status}
                label={r.status === "suspended" ? t("admin.clients.status.suspended") : t("admin.clients.status.active")}
              />
            ),
          },
          { key: "plan_name", header: t("admin.clients.col.plan"), cell: (r) => r.plan_name || "—" },
          {
            key: "expiry_date",
            header: t("admin.clients.col.expiry"),
            cell: (r) => formatDate(r.expiry_date),
          },
          {
            key: "branches_count",
            header: t("admin.clients.col.branches"),
            cell: (r) => String(r.branches_count ?? 0),
          },
          {
            key: "actions",
            header: " ",
            className: "min-w-[220px] max-w-[320px]",
            cell: (r) => {
              const suspended = String(r?.status || "").toLowerCase() === "suspended";
              return (
                <div className="flex flex-wrap items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    loading={proSavingId === r.id}
                    disabled={suspended || !proPlanId || savingId === r.id}
                    title={
                      suspended
                        ? t("admin.clients.quickPro.suspended")
                        : !proPlanId
                          ? t("admin.clients.quickPro.noPlan")
                          : t("admin.clients.quickPro.hint")
                    }
                    onClick={() => quickActivatePro(r)}
                  >
                    {t("admin.clients.quickPro")}
                  </Button>
                  <Link
                    href={`/admin/clients/${r.id}`}
                    className="inline-flex min-h-8 items-center rounded-lg border border-black/10 bg-white px-2 text-xs font-medium text-ink hover:bg-mist"
                  >
                    {t("admin.clients.view")}
                  </Link>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    loading={savingId === r.id}
                    disabled={proSavingId === r.id}
                    onClick={() => toggleDisable(r)}
                  >
                    {suspended ? t("admin.clients.enable") : t("admin.clients.disable")}
                  </Button>
                </div>
              );
            },
          },
        ]}
      />
    </div>
  );
}
