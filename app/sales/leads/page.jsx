"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { salesApi } from "../../../features/sales/sales.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import LeadsKanban from "../../../components/sales/LeadsKanban";
import { useToastStore } from "../../../components/ui/toastStore";
import { ConvertLeadModal } from "../../../components/sales/ConvertLeadModal";
import { LostReasonModal } from "../../../components/sales/LostReasonModal";
import { SALES_LEAD_STATUSES, canTransitionLeadStatus, formatLeadCrmError } from "../../../lib/crm/leadTransitions";

export default function SalesLeadsPage() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pushToast = useToastStore((s) => s.push);
  const [leads, setLeads] = useState([]);
  const [columnMeta, setColumnMeta] = useState({});
  const [loadingColumn, setLoadingColumn] = useState("");
  const [reps, setReps] = useState([]);
  const [zones, setZones] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [movingLeadId, setMovingLeadId] = useState(0);
  const [draft, setDraft] = useState({
    restaurant_name: "",
    contact_name: "",
    phone: "",
    assigned_rep_id: "",
    zone_id: "",
    lead_type: "restaurant",
  });
  const [filters, setFilters] = useState({ status: "", assigned_rep_id: "", zone_id: "", lead_type: "" });
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkRepId, setBulkRepId] = useState("");
  const [bulkSaving, setBulkSaving] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [convertingLead, setConvertingLead] = useState(null);
  const [lostModalOpen, setLostModalOpen] = useState(false);
  const [losingLead, setLosingLead] = useState(null);
  const [lostSaving, setLostSaving] = useState(false);

  const statuses = SALES_LEAD_STATUSES;
  const statusOptions = statuses.map((id) => ({ id, label: t(`sales.lead.status.${id}`) }));
  const queryStatus = String(searchParams?.get("status") || "");
  const shouldOpenCreate = searchParams?.get("new") === "1";

  useEffect(() => {
    if (shouldOpenCreate) setShowCreateForm(true);
  }, [shouldOpenCreate]);

  useEffect(() => {
    setFilters((prev) => (prev.status === queryStatus ? prev : { ...prev, status: queryStatus }));
    setSelectedIds([]);
  }, [queryStatus]);

  function flattenKanbanColumns(columns) {
    const all = [];
    statuses.forEach((status) => {
      const items = columns?.[status]?.items;
      if (Array.isArray(items)) all.push(...items);
    });
    return all;
  }

  function buildKanbanParams(extra = {}) {
    const params = {
      per_column: 50,
      columns: filters.status || statuses.join(","),
      status: filters.status || undefined,
      assigned_rep_id: filters.assigned_rep_id || undefined,
      zone_id: filters.zone_id || undefined,
      lead_type: filters.lead_type || undefined,
      ...extra,
    };
    return params;
  }

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [leadRes, repRes, zoneRes] = await Promise.all([
        salesApi.listLeadsKanban(buildKanbanParams()),
        salesApi.listReps(),
        salesApi.listZones(),
      ]);
      const columns = leadRes?.data?.columns || {};
      const meta = {};
      statuses.forEach((status) => {
        meta[status] = {
          total: columns[status]?.total ?? 0,
          has_more: Boolean(columns[status]?.has_more),
          next_cursor: columns[status]?.next_cursor || null,
        };
      });
      setColumnMeta(meta);
      setLeads(flattenKanbanColumns(columns));
      setReps(Array.isArray(repRes?.data) ? repRes.data : []);
      setZones(Array.isArray(zoneRes?.data) ? zoneRes.data : []);
    } catch (e) {
      setError(e?.message || t("sales.error.load"));
    } finally {
      setLoading(false);
    }
  }

  async function loadMoreColumn(status) {
    const cursor = columnMeta[status]?.next_cursor;
    if (!cursor || loadingColumn) return;
    setLoadingColumn(status);
    setError("");
    try {
      const res = await salesApi.listLeadsKanban(
        buildKanbanParams({
          columns: status,
          [`cursor_${status}`]: cursor,
        }),
      );
      const col = res?.data?.columns?.[status];
      if (!col) return;
      setLeads((prev) => {
        const ids = new Set(prev.map((l) => l.id));
        const merged = [...prev];
        (col.items || []).forEach((item) => {
          if (!ids.has(item.id)) merged.push(item);
        });
        return merged;
      });
      setColumnMeta((prev) => ({
        ...prev,
        [status]: {
          total: col.total ?? prev[status]?.total ?? 0,
          has_more: Boolean(col.has_more),
          next_cursor: col.next_cursor || null,
        },
      }));
    } catch (e) {
      setError(e?.message || t("sales.error.load"));
    } finally {
      setLoadingColumn("");
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.assigned_rep_id, filters.zone_id, filters.lead_type]);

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
        lead_type: draft.lead_type,
      });
      setDraft({ restaurant_name: "", contact_name: "", phone: "", assigned_rep_id: "", zone_id: "", lead_type: "restaurant" });
      setShowCreateForm(false);
      pushToast({ variant: "success", message: t("sales.leads.toast.created") });
      await load();
    } catch (e) {
      const message = e?.message || t("sales.error.save");
      setError(message);
      pushToast({ variant: "danger", message });
    } finally {
      setSaving(false);
    }
  }

  function openConvertModal(lead) {
    setConvertingLead(lead);
    setConvertModalOpen(true);
  }

  async function moveLeadToStatus(leadId, status) {
    const lead = leads.find((it) => it.id === leadId);
    if (!lead || lead.status === status) return;

    if (!canTransitionLeadStatus(lead.status, status, { isManager: true })) {
      pushToast({ variant: "danger", message: t("sales.lead.error.invalidTransition") });
      return;
    }

    if (status === "lost") {
      setLosingLead(lead);
      setLostModalOpen(true);
      return;
    }

    if (status === "won") {
      setMovingLeadId(leadId);
      setError("");
      setLeads((prev) => prev.map((item) => (item.id === leadId ? { ...item, status } : item)));
      try {
        await salesApi.updateLead(leadId, { status });
        pushToast({ variant: "success", message: t("sales.leads.toast.statusUpdated") });
        openConvertModal({ ...lead, status });
      } catch (e) {
        const message = formatLeadCrmError(e, t);
        setLeads((prev) => prev.map((item) => (item.id === leadId ? { ...item, status: lead.status } : item)));
        pushToast({ variant: "danger", message });
      } finally {
        setMovingLeadId(0);
      }
      return;
    }

    setMovingLeadId(leadId);
    setLeads((prev) => prev.map((item) => (item.id === leadId ? { ...item, status } : item)));
    try {
      await salesApi.updateLead(leadId, { status });
      pushToast({ variant: "success", message: t("sales.leads.toast.statusUpdated") });
    } catch (e) {
      const message = formatLeadCrmError(e, t);
      setLeads((prev) => prev.map((item) => (item.id === leadId ? { ...item, status: lead.status } : item)));
      pushToast({ variant: "danger", message });
    } finally {
      setMovingLeadId(0);
    }
  }

  async function confirmLostLead(payload) {
    if (!losingLead || lostSaving) return;
    setLostSaving(true);
    setLeads((prev) => prev.map((item) => (item.id === losingLead.id ? { ...item, status: "lost" } : item)));
    try {
      await salesApi.updateLead(losingLead.id, { status: "lost", ...payload });
      pushToast({ variant: "success", message: t("sales.leads.toast.statusUpdated") });
      setLostModalOpen(false);
      setLosingLead(null);
      await load();
    } catch (e) {
      const message = formatLeadCrmError(e, t);
      setLeads((prev) =>
        prev.map((item) => (item.id === losingLead.id ? { ...item, status: losingLead.status } : item)),
      );
      pushToast({ variant: "danger", message });
    } finally {
      setLostSaving(false);
    }
  }

  function toggleSelect(leadId, checked) {
    setSelectedIds((prev) => {
      if (checked) {
        if (prev.includes(leadId)) return prev;
        return [...prev, leadId];
      }
      return prev.filter((id) => id !== leadId);
    });
  }

  function toggleSelectAllInStatus(status, checked) {
    const ids = leads.filter((lead) => lead.status === status).map((lead) => lead.id);
    setSelectedIds((prev) => {
      if (checked) {
        const next = new Set(prev);
        ids.forEach((id) => next.add(id));
        return [...next];
      }
      return prev.filter((id) => !ids.includes(id));
    });
  }

  async function runBulkAssign() {
    const repId = Number(bulkRepId || 0);
    if (!selectedIds.length || !repId || bulkSaving) return;
    setBulkSaving(true);
    setError("");
    try {
      await salesApi.bulkAssignLeads({ lead_ids: selectedIds, assigned_rep_id: repId });
      pushToast({ variant: "success", message: t("sales.leads.toast.bulkAssigned") });
      setSelectedIds([]);
      await load();
    } catch (e) {
      const message = e?.message || t("sales.error.save");
      setError(message);
      pushToast({ variant: "danger", message });
    } finally {
      setBulkSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("sales.leads.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("sales.leads.subtitle")}</p>
        </div>
        <Button type="button" onClick={() => setShowCreateForm((s) => !s)}>
          {showCreateForm ? t("common.close") : t("sales.leads.add")}
        </Button>
      </div>

      {showCreateForm ? (
        <form onSubmit={createLead} className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-3">
          <FloatingInput
            id="lead-rest"
            label={draft.lead_type === "mall" ? t("sales.leads.field.mall") : t("sales.leads.field.restaurant")}
            value={draft.restaurant_name}
            onChange={(e) => setDraft((v) => ({ ...v, restaurant_name: e.target.value }))}
          />
          <FloatingInput id="lead-contact" label={t("sales.leads.field.contact")} value={draft.contact_name} onChange={(e) => setDraft((v) => ({ ...v, contact_name: e.target.value }))} />
          <FloatingInput id="lead-phone" label={t("sales.leads.field.phone")} value={draft.phone} onChange={(e) => setDraft((v) => ({ ...v, phone: e.target.value }))} />
          <div className="flex items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input type="radio" name="lead_type" value="restaurant" checked={draft.lead_type === "restaurant"} onChange={() => setDraft((v) => ({ ...v, lead_type: "restaurant" }))} />
              {t("sales.leads.type.restaurant")}
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input type="radio" name="lead_type" value="mall" checked={draft.lead_type === "mall"} onChange={() => setDraft((v) => ({ ...v, lead_type: "mall" }))} />
              {t("sales.leads.type.mall")}
            </label>
          </div>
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
      ) : null}

      <div className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-4">
        <select
          value={filters.lead_type}
          onChange={(e) => {
            setSelectedIds([]);
            setFilters((v) => ({ ...v, lead_type: e.target.value }));
          }}
          className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink"
        >
          <option value="">{t("sales.leads.filter.allTypes")}</option>
          <option value="restaurant">{t("sales.leads.type.restaurant")}</option>
          <option value="mall">{t("sales.leads.type.mall")}</option>
        </select>
        <select
          value={filters.status}
          onChange={(e) => {
            setSelectedIds([]);
            setFilters((v) => ({ ...v, status: e.target.value }));
          }}
          className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink"
        >
          <option value="">{t("sales.leads.filter.status")}</option>
          {statusOptions.map((status) => (
            <option key={status.id} value={status.id}>
              {status.label}
            </option>
          ))}
        </select>
        <select
          value={filters.assigned_rep_id}
          onChange={(e) => {
            setSelectedIds([]);
            setFilters((v) => ({ ...v, assigned_rep_id: e.target.value }));
          }}
          className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink"
        >
          <option value="">{t("sales.leads.filter.rep")}</option>
          {reps.map((rep) => (
            <option key={rep.id} value={String(rep.id)}>
              {rep.name}
            </option>
          ))}
        </select>
        <select
          value={filters.zone_id}
          onChange={(e) => {
            setSelectedIds([]);
            setFilters((v) => ({ ...v, zone_id: e.target.value }));
          }}
          className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink"
        >
          <option value="">{t("sales.leads.filter.zone")}</option>
          {zones.map((zone) => (
            <option key={zone.id} value={String(zone.id)}>
              {zone.name}
            </option>
          ))}
        </select>
      </div>

      {selectedIds.length > 0 ? (
        <div className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-3">
          <div className="flex items-center text-sm text-ink">{t("sales.leads.bulk.selected", { count: selectedIds.length })}</div>
          <select value={bulkRepId} onChange={(e) => setBulkRepId(e.target.value)} className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink">
            <option value="">{t("sales.leads.pickRep")}</option>
            {reps.map((rep) => (
              <option key={rep.id} value={String(rep.id)}>
                {rep.name}
              </option>
            ))}
          </select>
          <div className="flex items-end">
            <Button type="button" variant="secondary" loading={bulkSaving} disabled={!bulkRepId || !selectedIds.length} onClick={runBulkAssign}>
              {t("sales.leads.bulk.assign")}
            </Button>
          </div>
        </div>
      ) : null}

      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : (
        <>
          {movingLeadId ? <p className="text-xs text-graphite">{t("sales.leads.updatingStatus")}</p> : null}
          {leads.length ? (
            <LeadsKanban
              leads={leads}
              statuses={statusOptions}
              columnMeta={columnMeta}
              onLoadMoreColumn={loadMoreColumn}
              loadingColumn={loadingColumn}
              loadMoreLabel={t("sales.leads.kanban.loadMore")}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onToggleSelectAll={toggleSelectAllInStatus}
              onDropLead={moveLeadToStatus}
              selectAllLabel={t("sales.leads.kanban.selectAll")}
              dragLabel={t("sales.leads.kanban.drag")}
              clientsBasePath="/sales/clients"
              viewClientLabel={t("sales.lead.convert.viewClient")}
              convertOpenLabel={t("rep.leads.convert.open")}
              onConvertLead={openConvertModal}
              isManager
              onInvalidDrop={() => {
                pushToast({ variant: "danger", message: t("sales.lead.error.invalidTransition") });
              }}
            />
          ) : (
            <p className="text-sm text-graphite">{t("sales.leads.empty")}</p>
          )}
        </>
      )}

      {convertModalOpen && convertingLead ? (
        <ConvertLeadModal
          lead={convertingLead}
          loadPlans={() => salesApi.listPlans()}
          convertFn={(id, body) => salesApi.convertLead(id, body)}
          onClose={() => {
            setConvertModalOpen(false);
            setConvertingLead(null);
          }}
          onSuccess={() => {
            setConvertModalOpen(false);
            setConvertingLead(null);
            pushToast({ variant: "success", message: t("rep.leads.convert.success") });
            load();
            router.push("/sales/clients");
          }}
        />
      ) : null}

      <LostReasonModal
        open={lostModalOpen}
        loading={lostSaving}
        onClose={() => {
          if (lostSaving) return;
          setLostModalOpen(false);
          setLosingLead(null);
        }}
        onConfirm={confirmLostLead}
      />
    </div>
  );
}
