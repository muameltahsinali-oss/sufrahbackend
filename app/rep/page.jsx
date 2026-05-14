"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { pickPreferredPaidPlanId } from "../../lib/admin/planPicker";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { FloatingInput } from "../../components/ui/FloatingInput";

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

export default function RepClientsPage() {
  const { t, locale } = useI18n();
  const [clients, setClients] = useState([]);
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

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [clientRes, planRes, polRes] = await Promise.all([
        menuApi.getSalesRepClients(),
        menuApi.getSalesRepPlans(),
        menuApi.getSalesRepPolicy(),
      ]);
      const list = clientRes?.data ?? [];
      const planList = planRes?.data ?? [];
      setClients(Array.isArray(list) ? list : []);
      setPlans(Array.isArray(planList) ? planList.filter((p) => p?.is_active !== false) : []);
      setPolicy(polRes?.data || null);
    } catch (e) {
      setError(e?.message || t("rep.error.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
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
      if (draft.activate_subscription && draft.plan_id) {
        payload.plan_id = Number(draft.plan_id);
      }
      await menuApi.repCreateOwner(payload);
      setCreateSuccess(t("rep.create.success"));
      setDraft(EMPTY_DRAFT);
      setShowForm(false);
      await loadAll();
    } catch (err) {
      setCreateError(err?.message || t("rep.create.error"));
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
      await menuApi.repActivateSubscription({
        owner_user_id: ownerId,
        plan_id: Number(activating.planId),
        status: "active",
      });
      setActivating({ openFor: null, planId: "", saving: false, error: "" });
      await loadAll();
    } catch (e) {
      setActivating((s) => ({ ...s, saving: false, error: e?.message || t("rep.activate.error") }));
    }
  }

  const normalizedPhone = normalizePhone(draft.phone);
  const formValid =
    draft.name.trim().length >= 2 &&
    PHONE_REGEX.test(normalizedPhone) &&
    (!draft.activate_subscription || Boolean(draft.plan_id));

  const canActivate = policy?.can_activate_subscriptions !== false;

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
                        {p.name} ({p.interval})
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
                                  {p.name}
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
                              onClick={() => setActivating({ openFor: null, planId: "", saving: false, error: "" })}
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
                            onClick={() =>
                              setActivating({
                                openFor: c.id,
                                planId: hasPlan
                                  ? String(c.plan_id)
                                  : pickPreferredPaidPlanId(plans) || "",
                                saving: false,
                                error: "",
                              })
                            }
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
