"use client";

import { useEffect, useState } from "react";
import { salesApi } from "../../../features/sales/sales.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { useToastStore } from "../../../components/ui/toastStore";

const PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;

export default function SalesRepsPage() {
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const [reps, setReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({ name: "", phone: "" });

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await salesApi.listReps();
      setReps(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(e?.message || t("sales.error.load"));
      setReps([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onCreate(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await salesApi.createRep({ name: draft.name.trim(), phone: draft.phone.trim() });
      setDraft({ name: "", phone: "" });
      await load();
    } catch (e) {
      setError(e?.message || t("sales.error.save"));
    } finally {
      setSaving(false);
    }
  }

  async function toggleSuspend(rep) {
    setError("");
    try {
      await salesApi.updateRep(rep.id, {
        suspended_at: rep?.suspended_at ? null : new Date().toISOString(),
        suspension_reason: rep?.suspended_at ? null : "sales_manager",
      });
      pushToast({
        variant: "success",
        message: rep?.suspended_at ? t("sales.reps.toast.activated") : t("sales.reps.toast.suspended"),
      });
      await load();
    } catch (e) {
      const message = e?.message || t("sales.error.save");
      setError(message);
      pushToast({ variant: "danger", message });
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("sales.reps.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("sales.reps.subtitle")}</p>
      </div>

      <form onSubmit={onCreate} className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-3">
        <FloatingInput
          id="rep-name"
          label={t("sales.reps.field.name")}
          value={draft.name}
          onChange={(e) => setDraft((v) => ({ ...v, name: e.target.value }))}
        />
        <FloatingInput
          id="rep-phone"
          label={t("sales.reps.field.phone")}
          value={draft.phone}
          onChange={(e) => setDraft((v) => ({ ...v, phone: e.target.value }))}
        />
        <div className="flex items-end">
          <Button type="submit" loading={saving} disabled={!draft.name.trim() || !PHONE_REGEX.test(draft.phone.trim())}>
            {t("sales.reps.add")}
          </Button>
        </div>
      </form>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : (
        <div className="space-y-2">
          {reps.map((rep) => (
            <div key={rep.id} className="rounded-xl border border-black/10 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{rep.name}</p>
                  <p className="text-sm text-graphite">{rep.phone || "—"}</p>
                </div>
                <div className="flex gap-2">
                  <span className="rounded-full border border-black/10 bg-mist px-2 py-1 text-xs text-ink">
                    {rep?.suspended_at ? t("sales.reps.status.suspended") : t("sales.reps.status.active")}
                  </span>
                  <Button type="button" size="sm" variant={rep?.suspended_at ? "secondary" : "danger"} onClick={() => toggleSuspend(rep)}>
                    {rep?.suspended_at ? t("sales.reps.action.activate") : t("sales.reps.action.suspend")}
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {!reps.length ? <p className="text-sm text-graphite">{t("sales.reps.empty")}</p> : null}
        </div>
      )}
    </div>
  );
}
