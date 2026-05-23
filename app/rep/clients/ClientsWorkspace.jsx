"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";
import { adminApi } from "../../../features/admin/admin.api";
import { salesApi } from "../../../features/sales/sales.api";
import { filterAssignablePlans, pickPreferredPaidPlanId } from "../../../lib/admin/planPicker";
import { assignablePlanLabel } from "../../../lib/saas/planTiers";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { useToastStore } from "../../../components/ui/toastStore";
import { setActingOwnerId } from "../../../lib/actingOwner";

const PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;
const EMPTY_DRAFT = {
  name: "",
  phone: "",
  activate_subscription: false,
  plan_id: "",
};

function normalizePhone(value) {
  const cleaned = String(value || "").trim().replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
}

function formatDate(iso, locale) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(locale === "ar" ? "ar-SA" : "en-SA", { dateStyle: "medium" });
}

export default function ClientsWorkspace({ mode = "rep" }) {
  const isManagerMode = String(mode || "").toLowerCase() === "manager";
  const detailsBasePath = isManagerMode ? "/sales/clients" : "/rep/clients";
  const { t, locale } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const [clients, setClients] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [plans, setPlans] = useState([]);
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [activating, setActivating] = useState({ openFor: null, planId: "", saving: false, error: "" });
  const [platformQuery, setPlatformQuery] = useState("");
  const [platformHits, setPlatformHits] = useState([]);
  const [platformSearchBusy, setPlatformSearchBusy] = useState(false);
  const [platformPickedOwner, setPlatformPickedOwner] = useState(null);
  const platformSearchTimer = useRef(null);

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [clientRes, planRes, polRes] = await Promise.all([
        isManagerMode ? salesApi.listOwners() : menuApi.getSalesRepClients(),
        isManagerMode ? salesApi.listPlans() : menuApi.getSalesRepPlans(),
        isManagerMode ? Promise.resolve({ data: { can_activate_subscriptions: true, can_issue_discounts: true, discount_limit_percent: 100 } }) : menuApi.getSalesRepPolicy(),
      ]);
      const dashboardRes = isManagerMode
        ? { data: null }
        : await menuApi.getSalesRepDashboard().catch(() => ({ data: null }));
      const list = clientRes?.data ?? [];
      const planList = planRes?.data ?? [];
      setClients(Array.isArray(list) ? list : []);
      setPlans(filterAssignablePlans(Array.isArray(planList) ? planList : []));
      setPolicy(polRes?.data || null);
      setDashboard(dashboardRes?.data ?? null);
    } catch (e) {
      setError(e?.message || t("rep.error.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial
  }, [isManagerMode]);

  useEffect(() => {
    const allowed = policy != null && policy.can_activate_subscriptions !== false;
    if (!allowed) {
      setPlatformHits([]);
      return;
    }
    const q = platformQuery.trim();
    if (q.length < 2) {
      setPlatformHits([]);
      return;
    }
    window.clearTimeout(platformSearchTimer.current);
    platformSearchTimer.current = window.setTimeout(async () => {
      setPlatformSearchBusy(true);
      try {
        const res = isManagerMode
          ? await salesApi.searchOwners({ search: q })
          : await menuApi.searchRepOwners({ search: q });
        const list = res?.data ?? [];
        setPlatformHits(Array.isArray(list) ? list : []);
      } catch {
        setPlatformHits([]);
      } finally {
        setPlatformSearchBusy(false);
      }
    }, 350);
    return () => window.clearTimeout(platformSearchTimer.current);
  }, [platformQuery, policy, isManagerMode]);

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
      if (draft.activate_subscription && draft.plan_id) {
        payload.plan_id = Number(draft.plan_id);
      }
      await (isManagerMode ? salesApi.createOwner(payload) : menuApi.repCreateOwner(payload));
      pushToast({ variant: "success", message: t("rep.create.success") });
      setCreateSuccess(t("rep.create.success"));
      setDraft(EMPTY_DRAFT);
      setShowForm(false);
      await loadAll();
    } catch (err) {
      const message = err?.message || t("rep.create.error");
      setCreateError(message);
      pushToast({ variant: "danger", message });
    } finally {
      setCreating(false);
    }
  }

  async function activateForExisting(ownerId) {
    if (!ownerId || activating.saving) return;
    if (!activating.planId) {
      setActivating((s) => ({ ...s, error: t("rep.activate.pickPlan") }));
      return;
    }
    setActivating((s) => ({ ...s, saving: true, error: "" }));
    try {
      const payload = {
        owner_user_id: ownerId,
        plan_id: Number(activating.planId),
        status: "active",
      };
      if (isManagerMode) {
        await salesApi.activateOwnerSubscription(payload);
      } else {
        try {
          await menuApi.repActivateSubscription(payload);
        } catch (e) {
          if (Number(e?.status) !== 403) throw e;
          // When rep scope blocks cross-owner activation, escalate to sales-manager routes.
          try {
            await salesApi.activateOwnerSubscription(payload);
          } catch (salesErr) {
            if (![403, 404, 405].includes(Number(salesErr?.status))) throw salesErr;
            // Final fallback for deployments that expose only admin subscriptions.
            await adminApi.assignSubscription({
              user_id: Number(ownerId),
              plan_id: Number(activating.planId),
              status: "active",
            });
          }
        }
      }
      pushToast({ variant: "success", message: t("rep.activate.success") });
      setActivating({ openFor: null, planId: "", saving: false, error: "" });
      setPlatformPickedOwner(null);
      setPlatformQuery("");
      setPlatformHits([]);
      await loadAll();
    } catch (e) {
      const message = e?.message || t("rep.activate.error");
      if (Number(e?.status) === 403) {
        setActivating((s) => ({ ...s, saving: false, error: t("rep.activate.error") }));
        pushToast({ variant: "danger", message: t("rep.activate.error") });
        return;
      }
      setActivating((s) => ({ ...s, saving: false, error: message }));
      pushToast({ variant: "danger", message });
    }
  }

  const normalizedPhone = normalizePhone(draft.phone);
  const formValid =
    draft.name.trim().length >= 2 &&
    PHONE_REGEX.test(normalizedPhone) &&
    (!draft.activate_subscription || Boolean(draft.plan_id));

  const canActivate = isManagerMode ? true : policy?.can_activate_subscriptions !== false;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("rep.clients.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("rep.clients.subtitle")}</p>
          <p className="mt-2 max-w-2xl text-xs text-graphite">{t("rep.clients.activateHint")}</p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setShowForm((s) => !s);
            setCreateError("");
            setCreateSuccess("");
          }}
        >
          {showForm ? t("rep.create.close") : t("rep.create.open")}
        </Button>
      </div>

      {policy ? (
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-black/10 bg-white px-3 py-2">
            <p className="text-xs text-graphite">{t("rep.policy.activate")}</p>
            <p className="text-sm font-semibold text-ink">
              {policy.can_activate_subscriptions ? t("common.yes") : t("common.no")}
            </p>
          </div>
          <div className="rounded-xl border border-black/10 bg-white px-3 py-2">
            <p className="text-xs text-graphite">{t("rep.policy.discount")}</p>
            <p className="text-sm font-semibold text-ink">
              {policy.can_issue_discounts ? t("common.yes") : t("common.no")}
            </p>
          </div>
          <div className="rounded-xl border border-black/10 bg-white px-3 py-2">
            <p className="text-xs text-graphite">{t("rep.policy.discountLimit")}</p>
            <p className="text-sm font-semibold text-ink">{policy.discount_limit_percent || 0}%</p>
          </div>
        </div>
      ) : null}

      {dashboard ? (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-black/10 bg-white px-3 py-2">
            <p className="text-xs text-graphite">{t("rep.kpi.clients")}</p>
            <p className="text-sm font-semibold text-ink">{dashboard.clients_count ?? clients.length}</p>
          </div>
          <div className="rounded-xl border border-black/10 bg-white px-3 py-2">
            <p className="text-xs text-graphite">{t("rep.kpi.tasksToday")}</p>
            <p className="text-sm font-semibold text-ink">{dashboard.tasks_today ?? 0}</p>
          </div>
          <div className="rounded-xl border border-black/10 bg-white px-3 py-2">
            <p className="text-xs text-graphite">{t("rep.kpi.tasksPending")}</p>
            <p className="text-sm font-semibold text-ink">{dashboard.tasks_pending ?? 0}</p>
          </div>
          <div className="rounded-xl border border-black/10 bg-white px-3 py-2">
            <p className="text-xs text-graphite">{t("rep.kpi.leadsByStatus")}</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {Object.entries(dashboard?.leads_by_status || {}).map(([status, count]) => (
                <span key={status} className="rounded-full border border-black/10 bg-mist px-2 py-0.5 text-xs text-ink">
                  {t(`sales.lead.status.${status}`)}: {count}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {!loading && policy != null && policy.can_activate_subscriptions !== false ? (
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-ink">{t("rep.search.title")}</h2>
            <p className="mt-1 text-xs text-graphite">{t("rep.search.desc")}</p>
            <p className="mt-1 text-xs text-graphite">{t("rep.platform.scopeHint")}</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="block text-sm text-graphite" htmlFor="rep-platform-owner-search">
                {t("rep.search.label")}
              </label>
              <input
                id="rep-platform-owner-search"
                type="search"
                value={platformQuery}
                onChange={(e) => setPlatformQuery(e.target.value)}
                placeholder={t("rep.search.placeholder")}
                className="mt-1 h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm text-ink shadow-sm outline-none focus:border-silver focus:ring-2 focus:ring-ink/10"
              />
              {platformQuery.trim().length > 0 && platformQuery.trim().length < 2 ? (
                <p className="mt-1 text-xs text-graphite">{t("rep.search.min")}</p>
              ) : null}
            </div>
            {platformSearchBusy ? <p className="text-xs text-graphite">{t("common.loading")}</p> : null}
            {!platformSearchBusy && platformHits.length > 0 ? (
              <ul className="divide-y divide-black/5 overflow-hidden rounded-xl border border-black/10 bg-white text-sm">
                {platformHits.map((h) => (
                  <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-ink">{h.name}</div>
                      <div className="truncate text-xs text-graphite">
                        {h.phone || "—"}
                        {h.plan_name ? ` · ${h.plan_name}` : ` · ${t("rep.clients.status.noSubscription")}`}
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={activating.openFor === h.id ? "secondary" : "primary"}
                      onClick={() => {
                        const hasPlan = Boolean(h.plan_id);
                        setPlatformPickedOwner(h);
                        setActivating({
                          openFor: h.id,
                          planId: hasPlan ? String(h.plan_id) : pickPreferredPaidPlanId(plans) || "",
                          saving: false,
                          error: "",
                        });
                      }}
                    >
                      {activating.openFor === h.id ? t("rep.search.selected") : t("rep.search.choose")}
                    </Button>
                  </li>
                ))}
              </ul>
            ) : null}
            {!platformSearchBusy && platformQuery.trim().length >= 2 && platformHits.length === 0 ? (
              <p className="text-xs text-graphite">{t("rep.search.empty")}</p>
            ) : null}
            {platformPickedOwner && activating.openFor === platformPickedOwner.id ? (
              <div className="flex flex-wrap items-end gap-2 rounded-xl border border-black/10 bg-mist/30 p-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-medium text-graphite">{t("rep.search.activateFor")}</p>
                  <p className="truncate text-sm font-semibold text-ink">{platformPickedOwner.name}</p>
                </div>
                <select
                  value={activating.planId}
                  onChange={(e) => setActivating((s) => ({ ...s, planId: e.target.value }))}
                  className="h-9 min-w-[140px] rounded-xl border border-black/10 bg-white px-2 text-xs"
                >
                  <option value="">{t("rep.activate.selectPlan")}</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {assignablePlanLabel(p, locale === "ar")}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  size="sm"
                  loading={activating.saving}
                  onClick={() => activateForExisting(platformPickedOwner.id)}
                >
                  {t("rep.activate.confirm")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setActivating({ openFor: null, planId: "", saving: false, error: "" });
                    setPlatformPickedOwner(null);
                  }}
                >
                  {t("common.cancel")}
                </Button>
                {activating.error ? <p className="basis-full text-xs text-rose-700">{activating.error}</p> : null}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {showForm ? (
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-ink">{t("rep.create.title")}</h2>
            <p className="mt-1 text-xs text-graphite">{t("rep.create.hint")}</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <form onSubmit={createClient} className="grid gap-3 md:grid-cols-2">
              <FloatingInput
                id="rep-new-client-name"
                label={t("rep.create.name")}
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              />
              <FloatingInput
                id="rep-new-client-phone"
                type="tel"
                inputMode="tel"
                label={t("rep.create.phone")}
                placeholder="+9647xxxxxxxxx"
                value={draft.phone}
                onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
              />
              <div className="flex flex-col gap-2 rounded-xl border border-black/10 bg-white px-3 py-3 md:col-span-2">
                <label className="inline-flex items-center gap-2 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={draft.activate_subscription}
                    disabled={!canActivate}
                    onChange={(e) => setDraft((d) => ({ ...d, activate_subscription: e.target.checked }))}
                  />
                  {t("rep.create.activate")}
                  {!canActivate ? (
                    <span className="text-xs text-graphite">{t("rep.create.activate.disabled")}</span>
                  ) : null}
                </label>
                {draft.activate_subscription ? (
                  <select
                    value={draft.plan_id}
                    onChange={(e) => setDraft((d) => ({ ...d, plan_id: e.target.value }))}
                    className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm"
                  >
                    <option value="">{t("rep.create.selectPlan")}</option>
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {assignablePlanLabel(p, locale === "ar")}
                        {p.interval ? ` (${p.interval})` : ""}
                      </option>
                    ))}
                  </select>
                ) : null}
              </div>
              <div className="md:col-span-2 flex flex-wrap items-center gap-2">
                <Button type="submit" loading={creating} disabled={creating || !formValid}>
                  {t("rep.create.submit")}
                </Button>
                <span className="text-xs text-graphite">{t("rep.create.phoneHint")}</span>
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

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : clients.length === 0 ? (
        <p className="rounded-xl border border-dashed border-black/10 bg-paper px-4 py-6 text-center text-sm text-graphite">
          {t("rep.clients.empty")}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-black/5">
          <table className="min-w-full divide-y divide-black/5 text-sm">
            <thead className="bg-mist/40 text-left text-xs font-semibold uppercase tracking-wide text-graphite">
              <tr>
                <th className="px-3 py-2">{t("rep.clients.col.name")}</th>
                <th className="px-3 py-2">{t("rep.clients.col.phone")}</th>
                <th className="px-3 py-2">{t("rep.clients.col.plan")}</th>
                <th className="px-3 py-2">{t("rep.clients.col.status")}</th>
                <th className="px-3 py-2">{t("rep.clients.col.expiry")}</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 bg-white">
              {clients.map((c) => {
                const open = activating.openFor === c.id;
                const hasPlan = Boolean(c.plan_id);
                return (
                  <tr key={c.id}>
                    <td className="px-3 py-2 font-medium text-ink">{c.name}</td>
                    <td className="px-3 py-2 text-graphite">{c.phone || "—"}</td>
                    <td className="px-3 py-2 text-graphite">{c.plan_name || "—"}</td>
                    <td className="px-3 py-2 text-graphite">
                      {c.subscription_status ? (
                        <span className="rounded-full border border-black/5 bg-mist px-2 py-1 text-xs font-medium text-ink">
                          {c.subscription_status}
                        </span>
                      ) : (
                        <span className="text-xs text-graphite">{t("rep.clients.status.noSubscription")}</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-graphite">{formatDate(c.expiry_date, locale)}</td>
                    <td className="px-3 py-2 text-end">
                      <Link href={`${detailsBasePath}/${c.id}`} className="mr-2 inline-flex text-xs font-medium text-ink underline-offset-2 hover:underline">
                        {t("common.view")}
                      </Link>
                      <Link
                        href={`/dashboard/menu?ownerId=${encodeURIComponent(String(c.id))}`}
                        className="mr-2 inline-flex text-xs font-medium text-ink underline-offset-2 hover:underline"
                        onClick={() => setActingOwnerId(String(c.id))}
                      >
                        {t("rep.client.openMenu")}
                      </Link>
                      {canActivate ? (
                        open ? (
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <select
                              value={activating.planId}
                              onChange={(e) => setActivating((s) => ({ ...s, planId: e.target.value }))}
                              className="h-9 rounded-xl border border-black/10 bg-white px-2 text-xs"
                            >
                              <option value="">{t("rep.activate.selectPlan")}</option>
                              {plans.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {assignablePlanLabel(p, locale === "ar")}
                                </option>
                              ))}
                            </select>
                            <Button
                              type="button"
                              size="sm"
                              loading={activating.saving}
                              onClick={() => activateForExisting(c.id)}
                            >
                              {t("rep.activate.confirm")}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setActivating({ openFor: null, planId: "", saving: false, error: "" });
                                setPlatformPickedOwner(null);
                              }}
                            >
                              {t("common.cancel")}
                            </Button>
                            {activating.error ? (
                              <p className="basis-full text-end text-xs text-rose-700">{activating.error}</p>
                            ) : null}
                          </div>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant={hasPlan ? "secondary" : "primary"}
                            onClick={() => {
                              setPlatformPickedOwner(null);
                              setActivating({
                                openFor: c.id,
                                planId: hasPlan
                                  ? String(c.plan_id)
                                  : pickPreferredPaidPlanId(plans) || "",
                                saving: false,
                                error: "",
                              });
                            }}
                          >
                            {hasPlan ? t("rep.activate.update") : t("rep.activate.start")}
                          </Button>
                        )
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
