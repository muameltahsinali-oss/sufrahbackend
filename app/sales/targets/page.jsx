"use client";

import { useEffect, useState } from "react";
import { salesApi } from "../../../features/sales/sales.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";

export default function SalesTargetsPage() {
  const { t } = useI18n();
  const [targets, setTargets] = useState([]);
  const [reps, setReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [draft, setDraft] = useState({ rep_user_id: "", metric: "owners_created", target_value: "10" });

  async function load(nextPeriod = period) {
    setLoading(true);
    setError("");
    try {
      const [targetRes, repRes] = await Promise.all([salesApi.listTargets({ period: nextPeriod }), salesApi.listReps()]);
      setTargets(Array.isArray(targetRes?.data) ? targetRes.data : []);
      setReps(Array.isArray(repRes?.data) ? repRes.data : []);
    } catch (e) {
      setError(e?.message || t("sales.error.load"));
      setTargets([]);
      setReps([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveTarget(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await salesApi.upsertTarget({
        rep_user_id: Number(draft.rep_user_id),
        period,
        metric: draft.metric,
        target_value: Number(draft.target_value),
      });
      await load(period);
    } catch (e) {
      setError(e?.message || t("sales.error.save"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("sales.targets.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("sales.targets.subtitle")}</p>
      </div>

      <form onSubmit={saveTarget} className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-4">
        <FloatingInput id="target-period" type="month" label={t("sales.targets.field.period")} value={period} onChange={(e) => setPeriod(e.target.value)} />
        <select value={draft.rep_user_id} onChange={(e) => setDraft((v) => ({ ...v, rep_user_id: e.target.value }))} className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink">
          <option value="">{t("sales.targets.pickRep")}</option>
          {reps.map((rep) => (
            <option key={rep.id} value={String(rep.id)}>
              {rep.name}
            </option>
          ))}
        </select>
        <select value={draft.metric} onChange={(e) => setDraft((v) => ({ ...v, metric: e.target.value }))} className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink">
          <option value="leads_contacted">{t("sales.targets.metric.leads_contacted")}</option>
          <option value="owners_created">{t("sales.targets.metric.owners_created")}</option>
          <option value="subscriptions_activated">{t("sales.targets.metric.subscriptions_activated")}</option>
          <option value="visits_done">{t("sales.targets.metric.visits_done")}</option>
        </select>
        <FloatingInput id="target-value" type="number" label={t("sales.targets.field.value")} value={draft.target_value} onChange={(e) => setDraft((v) => ({ ...v, target_value: e.target.value }))} />
        <div className="md:col-span-4">
          <Button type="submit" loading={saving} disabled={!draft.rep_user_id || Number(draft.target_value) <= 0}>
            {t("sales.targets.save")}
          </Button>
        </div>
      </form>

      <div className="flex gap-2">
        <Button type="button" variant="secondary" onClick={() => load(period)}>
          {t("common.refresh")}
        </Button>
      </div>

      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : (
        <div className="space-y-2">
          {targets.map((target) => (
            <div key={target.id} className="rounded-xl border border-black/10 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{target.rep_name || target.rep_user_id}</p>
                  <p className="text-sm text-graphite">{target.metric}</p>
                </div>
                <div className="font-semibold text-ink">{target.target_value}</div>
              </div>
            </div>
          ))}
          {!targets.length ? <p className="text-sm text-graphite">{t("sales.targets.empty")}</p> : null}
        </div>
      )}
    </div>
  );
}
