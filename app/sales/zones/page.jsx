"use client";

import { useEffect, useState } from "react";
import { salesApi } from "../../../features/sales/sales.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { useToastStore } from "../../../components/ui/toastStore";

export default function SalesZonesPage() {
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const [zones, setZones] = useState([]);
  const [reps, setReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({ name: "", name_ar: "" });
  const [assignRepByZone, setAssignRepByZone] = useState({});

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [zoneRes, repRes] = await Promise.all([salesApi.listZones(), salesApi.listReps()]);
      setZones(Array.isArray(zoneRes?.data) ? zoneRes.data : []);
      setReps(Array.isArray(repRes?.data) ? repRes.data : []);
    } catch (e) {
      setError(e?.message || t("sales.error.load"));
      setZones([]);
      setReps([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createZone(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await salesApi.createZone({ name: draft.name.trim(), name_ar: draft.name_ar.trim() || null });
      setDraft({ name: "", name_ar: "" });
      await load();
    } catch (e) {
      setError(e?.message || t("sales.error.save"));
    } finally {
      setSaving(false);
    }
  }

  async function assignRep(zoneId) {
    const repId = Number(assignRepByZone?.[zoneId] || 0);
    if (!repId) return;
    setError("");
    try {
      await salesApi.assignZoneReps(zoneId, { rep_user_ids: [repId] });
      pushToast({ variant: "success", message: t("sales.zones.toast.assigned") });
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
        <h1 className="text-xl font-semibold text-ink">{t("sales.zones.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("sales.zones.subtitle")}</p>
      </div>

      <form onSubmit={createZone} className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-3">
        <FloatingInput id="zone-name" label={t("sales.zones.field.name")} value={draft.name} onChange={(e) => setDraft((v) => ({ ...v, name: e.target.value }))} />
        <FloatingInput id="zone-name-ar" label={t("sales.zones.field.nameAr")} value={draft.name_ar} onChange={(e) => setDraft((v) => ({ ...v, name_ar: e.target.value }))} />
        <div className="flex items-end">
          <Button type="submit" loading={saving} disabled={!draft.name.trim()}>
            {t("sales.zones.add")}
          </Button>
        </div>
      </form>

      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}

      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : (
        <div className="space-y-2">
          {zones.map((zone) => (
            <div key={zone.id} className="rounded-xl border border-black/10 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{zone.name}</p>
                  <p className="text-sm text-graphite">{zone.name_ar || "—"}</p>
                </div>
                <div className="text-xs text-graphite">{t("sales.zones.leadsCount", { count: Number(zone?.leads_count || 0) })}</div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <select
                  value={assignRepByZone?.[zone.id] || ""}
                  onChange={(e) => setAssignRepByZone((v) => ({ ...v, [zone.id]: e.target.value }))}
                  className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink"
                >
                  <option value="">{t("sales.zones.pickRep")}</option>
                  {reps.map((rep) => (
                    <option key={rep.id} value={String(rep.id)}>
                      {rep.name}
                    </option>
                  ))}
                </select>
                <Button type="button" size="sm" variant="secondary" onClick={() => assignRep(zone.id)}>
                  {t("sales.zones.assign")}
                </Button>
              </div>
            </div>
          ))}
          {!zones.length ? <p className="text-sm text-graphite">{t("sales.zones.empty")}</p> : null}
        </div>
      )}
    </div>
  );
}
