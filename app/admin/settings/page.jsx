"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { FloatingInput } from "../../../components/ui/FloatingInput";

export default function AdminSettingsPage() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [reps, setReps] = useState([]);
  const [draft, setDraft] = useState({
    name: "",
    phone: "",
    role: "sales_rep",
    manager_id: "",
    discount_limit_percent: "20",
    can_activate_subscriptions: true,
    can_issue_discounts: true,
  });
  const PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;

  async function loadReps() {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.listSalesReps();
      const list = res?.data ?? [];
      setReps(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e?.message || t("admin.salesRep.error.load"));
      setReps([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createRep(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await adminApi.createSalesRep({
        name: draft.name.trim(),
        phone: draft.phone.trim(),
        role: draft.role,
        manager_id: draft.role === "sales_rep" && draft.manager_id ? Number(draft.manager_id) : null,
        discount_limit_percent: Number(draft.discount_limit_percent || 20),
        can_activate_subscriptions: Boolean(draft.can_activate_subscriptions),
        can_issue_discounts: Boolean(draft.can_issue_discounts),
      });
      setDraft({
        name: "",
        phone: "",
        role: "sales_rep",
        manager_id: "",
        discount_limit_percent: "20",
        can_activate_subscriptions: true,
        can_issue_discounts: true,
      });
      await loadReps();
    } catch (e) {
      setError(e?.message || t("admin.salesRep.error.create"));
    } finally {
      setSaving(false);
    }
  }

  async function updateRep(repId, body) {
    setError("");
    try {
      await adminApi.updateSalesRep(repId, body);
      await loadReps();
    } catch (e) {
      setError(e?.message || t("admin.salesRep.error.update"));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.settings.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.settings.placeholder")}</p>
      </div>
      <ul className="list-inside list-disc space-y-2 text-sm text-graphite">
        <li>
          <Link href="/admin/operations" className="font-medium text-ink underline-offset-2 hover:underline">
            {t("admin.nav.operations")}
          </Link>
        </li>
        <li>
          <Link href="/admin/health" className="font-medium text-ink underline-offset-2 hover:underline">
            {t("admin.nav.health")}
          </Link>
        </li>
        <li>
          <Link href="/admin/platform" className="font-medium text-ink underline-offset-2 hover:underline">
            {t("admin.nav.platform")}
          </Link>
        </li>
        <li>
          <span className="text-graphite">{t("admin.settings.docsHint")}</span>{" "}
          <code className="rounded bg-mist px-1.5 py-0.5 text-xs text-ink">docs/admin/openapi-admin.yaml</code>
        </li>
      </ul>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-ink">{t("admin.salesRep.title")}</h2>
          <p className="mt-1 text-sm text-graphite">{t("admin.salesRep.subtitle")}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={createRep} className="grid gap-3 md:grid-cols-2">
            <FloatingInput
              id="rep-name"
              label={t("admin.salesRep.field.name")}
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            />
            <FloatingInput
              id="rep-phone"
              label={t("admin.salesRep.field.phone")}
              value={draft.phone}
              onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
            />
            <FloatingInput
              id="rep-discount"
              type="number"
              label={t("admin.salesRep.field.discount")}
              value={draft.discount_limit_percent}
              onChange={(e) => setDraft((d) => ({ ...d, discount_limit_percent: e.target.value }))}
              min={1}
              max={100}
            />
            <div className="grid gap-2 sm:grid-cols-2 md:col-span-2">
              <label className="text-sm font-medium text-ink">
                Role
                <select
                  className="mt-1 h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm text-ink"
                  value={draft.role}
                  onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value, manager_id: e.target.value === "sales_rep" ? d.manager_id : "" }))}
                >
                  <option value="sales_rep">sales_rep</option>
                  <option value="sales_manager">sales_manager</option>
                </select>
              </label>
              <label className="text-sm font-medium text-ink">
                Manager (for sales_rep)
                <select
                  className="mt-1 h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm text-ink"
                  value={draft.manager_id}
                  onChange={(e) => setDraft((d) => ({ ...d, manager_id: e.target.value }))}
                  disabled={draft.role !== "sales_rep"}
                >
                  <option value="">None</option>
                  {reps
                    .filter((rep) => rep.role === "sales_manager")
                    .map((mgr) => (
                      <option key={mgr.id} value={String(mgr.id)}>
                        {mgr.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <div className="flex items-center gap-4 rounded-xl border border-black/10 bg-white px-3 py-3">
              <label className="inline-flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={draft.can_activate_subscriptions}
                  onChange={(e) => setDraft((d) => ({ ...d, can_activate_subscriptions: e.target.checked }))}
                />
                {t("admin.salesRep.field.canActivate")}
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={draft.can_issue_discounts}
                  onChange={(e) => setDraft((d) => ({ ...d, can_issue_discounts: e.target.checked }))}
                />
                {t("admin.salesRep.field.canDiscount")}
              </label>
            </div>
            <div className="md:col-span-2">
              <Button
                type="submit"
                loading={saving}
                disabled={
                  saving ||
                  !draft.name.trim() ||
                  !PHONE_REGEX.test(draft.phone.trim()) ||
                  Number(draft.discount_limit_percent) < 1 ||
                  Number(draft.discount_limit_percent) > 100
                }
              >
                {t("admin.salesRep.create")}
              </Button>
            </div>
          </form>

          {error ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {error}
            </div>
          ) : null}

          {loading ? <p className="text-sm text-graphite">{t("common.loading")}</p> : null}

          {!loading && reps.length === 0 ? (
            <p className="text-sm text-graphite">{t("admin.salesRep.empty")}</p>
          ) : null}

          {!loading && reps.length > 0 ? (
            <div className="space-y-3">
              {reps.map((rep) => {
                const suspended = Boolean(rep?.suspended_at);
                const profile = rep?.profile || {};
                return (
                  <div key={rep.id} className="rounded-xl border border-black/10 bg-white px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-ink">{rep.name}</p>
                        <p className="text-sm text-graphite">{rep.phone || "—"} · {rep.role}</p>
                      </div>
                      <span className="rounded-full border border-black/10 bg-mist px-2 py-1 text-xs text-ink">
                        {suspended ? t("admin.salesRep.status.suspended") : t("admin.salesRep.status.active")}
                      </span>
                    </div>
                    <div className="mt-3 grid gap-2 text-sm text-graphite md:grid-cols-3">
                      <p>
                        {t("admin.salesRep.field.discount")}:{" "}
                        <span className="font-medium text-ink">{profile.discount_limit_percent ?? 20}%</span>
                      </p>
                      <p>
                        {t("admin.salesRep.field.canActivate")}:{" "}
                        <span className="font-medium text-ink">{profile.can_activate_subscriptions ? t("common.yes") : t("common.no")}</span>
                      </p>
                      <p>
                        {t("admin.salesRep.field.canDiscount")}:{" "}
                        <span className="font-medium text-ink">{profile.can_issue_discounts ? t("common.yes") : t("common.no")}</span>
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          updateRep(rep.id, {
                            can_activate_subscriptions: !profile.can_activate_subscriptions,
                          })
                        }
                      >
                        {profile.can_activate_subscriptions ? t("admin.salesRep.action.disableActivate") : t("admin.salesRep.action.enableActivate")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          updateRep(rep.id, {
                            can_issue_discounts: !profile.can_issue_discounts,
                          })
                        }
                      >
                        {profile.can_issue_discounts ? t("admin.salesRep.action.disableDiscount") : t("admin.salesRep.action.enableDiscount")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={suspended ? "secondary" : "danger"}
                        onClick={() =>
                          updateRep(rep.id, {
                            suspended_at: suspended ? null : new Date().toISOString(),
                            suspension_reason: suspended ? null : "admin",
                          })
                        }
                      >
                        {suspended ? t("admin.salesRep.action.activateRep") : t("admin.salesRep.action.suspendRep")}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
