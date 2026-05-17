"use client";

import { useEffect, useState } from "react";
import { salesApi } from "../../../features/sales/sales.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";

export default function SalesLeadsPage() {
  const { t } = useI18n();
  const [leads, setLeads] = useState([]);
  const [reps, setReps] = useState([]);
  const [zones, setZones] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({
    restaurant_name: "",
    contact_name: "",
    phone: "",
    assigned_rep_id: "",
    zone_id: "",
  });
  const [bulk, setBulk] = useState({ lead_ids: "", assigned_rep_id: "" });

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [leadRes, repRes, zoneRes] = await Promise.all([
        salesApi.listLeads(),
        salesApi.listReps(),
        salesApi.listZones(),
      ]);
      setLeads(Array.isArray(leadRes?.data) ? leadRes.data : []);
      setReps(Array.isArray(repRes?.data) ? repRes.data : []);
      setZones(Array.isArray(zoneRes?.data) ? zoneRes.data : []);
    } catch (e) {
      setError(e?.message || t("sales.error.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createLead(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await salesApi.createLead({
        restaurant_name: draft.restaurant_name.trim(),
        contact_name: draft.contact_name.trim() || null,
        phone: draft.phone.trim() || null,
        assigned_rep_id: Number(draft.assigned_rep_id),
        zone_id: draft.zone_id ? Number(draft.zone_id) : null,
      });
      setDraft({ restaurant_name: "", contact_name: "", phone: "", assigned_rep_id: "", zone_id: "" });
      await load();
    } catch (e) {
      setError(e?.message || t("sales.error.save"));
    } finally {
      setSaving(false);
    }
  }

  async function runBulkAssign() {
    const ids = String(bulk.lead_ids || "")
      .split(",")
      .map((v) => Number(v.trim()))
      .filter((v) => Number.isFinite(v) && v > 0);
    const repId = Number(bulk.assigned_rep_id || 0);
    if (!ids.length || !repId) return;
    await salesApi.bulkAssignLeads({ lead_ids: ids, assigned_rep_id: repId });
    await load();
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("sales.leads.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("sales.leads.subtitle")}</p>
      </div>

      <form onSubmit={createLead} className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-3">
        <FloatingInput id="lead-rest" label={t("sales.leads.field.restaurant")} value={draft.restaurant_name} onChange={(e) => setDraft((v) => ({ ...v, restaurant_name: e.target.value }))} />
        <FloatingInput id="lead-contact" label={t("sales.leads.field.contact")} value={draft.contact_name} onChange={(e) => setDraft((v) => ({ ...v, contact_name: e.target.value }))} />
        <FloatingInput id="lead-phone" label={t("sales.leads.field.phone")} value={draft.phone} onChange={(e) => setDraft((v) => ({ ...v, phone: e.target.value }))} />
        <select value={draft.assigned_rep_id} onChange={(e) => setDraft((v) => ({ ...v, assigned_rep_id: e.target.value }))} className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink">
          <option value="">{t("sales.leads.pickRep")}</option>
          {reps.map((rep) => (
            <option key={rep.id} value={String(rep.id)}>
              {rep.name}
            </option>
          ))}
        </select>
        <select value={draft.zone_id} onChange={(e) => setDraft((v) => ({ ...v, zone_id: e.target.value }))} className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink">
          <option value="">{t("sales.leads.pickZone")}</option>
          {zones.map((zone) => (
            <option key={zone.id} value={String(zone.id)}>
              {zone.name}
            </option>
          ))}
        </select>
        <div className="flex items-end">
          <Button type="submit" loading={saving} disabled={!draft.restaurant_name.trim() || !draft.assigned_rep_id}>
            {t("sales.leads.add")}
          </Button>
        </div>
      </form>

      <div className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-3">
        <FloatingInput id="bulk-ids" label={t("sales.leads.bulk.ids")} value={bulk.lead_ids} onChange={(e) => setBulk((v) => ({ ...v, lead_ids: e.target.value }))} />
        <select value={bulk.assigned_rep_id} onChange={(e) => setBulk((v) => ({ ...v, assigned_rep_id: e.target.value }))} className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink">
          <option value="">{t("sales.leads.pickRep")}</option>
          {reps.map((rep) => (
            <option key={rep.id} value={String(rep.id)}>
              {rep.name}
            </option>
          ))}
        </select>
        <div className="flex items-end">
          <Button type="button" variant="secondary" onClick={runBulkAssign}>
            {t("sales.leads.bulk.assign")}
          </Button>
        </div>
      </div>

      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : (
        <div className="space-y-2">
          {leads.map((lead) => (
            <div key={lead.id} className="rounded-xl border border-black/10 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{lead.restaurant_name}</p>
                  <p className="text-sm text-graphite">{lead.contact_name || lead.phone || "—"}</p>
                </div>
                <span className="rounded-full border border-black/10 bg-mist px-2 py-1 text-xs text-ink">
                  {t(`sales.lead.status.${lead.status}`)}
                </span>
              </div>
            </div>
          ))}
          {!leads.length ? <p className="text-sm text-graphite">{t("sales.leads.empty")}</p> : null}
        </div>
      )}
    </div>
  );
}
