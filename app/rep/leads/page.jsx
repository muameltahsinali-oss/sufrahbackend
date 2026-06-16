"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { useToastStore } from "../../../components/ui/toastStore";
import { ConvertLeadModal } from "../../../components/sales/ConvertLeadModal";
import { LostReasonModal } from "../../../components/sales/LostReasonModal";

export default function RepLeadsPage() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pushToast = useToastStore((s) => s.push);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(0);
  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [convertingLead, setConvertingLead] = useState(null);
  const [lostModalOpen, setLostModalOpen] = useState(false);
  const [losingLead, setLosingLead] = useState(null);
  const [lostSaving, setLostSaving] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({
    restaurant_name: "",
    contact_name: "",
    phone: "",
    lead_type: "restaurant",
  });

  const statuses = ["new", "contacted", "visit_scheduled", "demo_done", "won", "lost"];
  const statusFilter = String(searchParams?.get("status") || "").trim();
  const shouldOpenCreate = searchParams?.get("new") === "1";

  useEffect(() => {
    if (shouldOpenCreate) setShowCreateForm(true);
  }, [shouldOpenCreate]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await menuApi.getSalesRepLeads(statusFilter ? { status: statusFilter } : {});
      setLeads(Array.isArray(res?.data) ? res.data : []);
    } catch (e) {
      setError(e?.message || t("rep.error.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function createLead(e) {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setError("");
    try {
      await menuApi.createSalesRepLead({
        restaurant_name: draft.restaurant_name.trim(),
        contact_name: draft.contact_name.trim() || null,
        phone: draft.phone.trim() || null,
        lead_type: draft.lead_type,
      });
      setDraft({ restaurant_name: "", contact_name: "", phone: "", lead_type: "restaurant" });
      setShowCreateForm(false);
      pushToast({ variant: "success", message: t("rep.leads.toast.created") });
      await load();
    } catch (e) {
      const message = e?.message || t("rep.error.load");
      setError(message);
      pushToast({ variant: "danger", message });
    } finally {
      setCreating(false);
    }
  }

  function openConvertModal(lead) {
    setConvertingLead(lead);
    setConvertModalOpen(true);
  }

  async function updateStatus(lead, next) {
    if (!next || lead.status === next) return;

    if (next === "lost") {
      setLosingLead(lead);
      setLostModalOpen(true);
      return;
    }

    if (next === "won") {
      setSavingId(lead.id);
      setError("");
      try {
        await menuApi.updateSalesRepLead(lead.id, { status: next });
        pushToast({ variant: "success", message: t("rep.leads.toast.statusUpdated") });
        await load();
        openConvertModal({ ...lead, status: next });
      } catch (e) {
        const message = e?.message || t("rep.error.load");
        setError(message);
        pushToast({ variant: "danger", message });
      } finally {
        setSavingId(0);
      }
      return;
    }

    setSavingId(lead.id);
    setError("");
    try {
      await menuApi.updateSalesRepLead(lead.id, { status: next });
      pushToast({ variant: "success", message: t("rep.leads.toast.statusUpdated") });
      await load();
    } catch (e) {
      const message = e?.message || t("rep.error.load");
      setError(message);
      pushToast({ variant: "danger", message });
    } finally {
      setSavingId(0);
    }
  }

  async function confirmLostLead(payload) {
    if (!losingLead || lostSaving) return;
    setLostSaving(true);
    setError("");
    try {
      await menuApi.updateSalesRepLead(losingLead.id, { status: "lost", ...payload });
      pushToast({ variant: "success", message: t("rep.leads.toast.statusUpdated") });
      setLostModalOpen(false);
      setLosingLead(null);
      await load();
    } catch (e) {
      const message = e?.message || t("rep.error.load");
      setError(message);
      pushToast({ variant: "danger", message });
    } finally {
      setLostSaving(false);
    }
  }

  const clientsBasePath = "/rep/clients";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("rep.leads.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("rep.leads.subtitle")}</p>
        </div>
        <Button type="button" onClick={() => setShowCreateForm((s) => !s)}>
          {showCreateForm ? t("common.close") : t("rep.leads.add")}
        </Button>
      </div>

      {showCreateForm ? (
        <form onSubmit={createLead} className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-3">
          <FloatingInput
            id="rep-lead-name"
            label={draft.lead_type === "mall" ? t("sales.leads.field.mall") : t("sales.leads.field.restaurant")}
            value={draft.restaurant_name}
            onChange={(e) => setDraft((v) => ({ ...v, restaurant_name: e.target.value }))}
          />
          <FloatingInput
            id="rep-lead-contact"
            label={t("sales.leads.field.contact")}
            value={draft.contact_name}
            onChange={(e) => setDraft((v) => ({ ...v, contact_name: e.target.value }))}
          />
          <FloatingInput
            id="rep-lead-phone"
            label={t("sales.leads.field.phone")}
            value={draft.phone}
            onChange={(e) => setDraft((v) => ({ ...v, phone: e.target.value }))}
          />
          <div className="flex items-center gap-4 md:col-span-2">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input
                type="radio"
                name="rep_lead_type"
                value="restaurant"
                checked={draft.lead_type === "restaurant"}
                onChange={() => setDraft((v) => ({ ...v, lead_type: "restaurant" }))}
              />
              {t("sales.leads.type.restaurant")}
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input
                type="radio"
                name="rep_lead_type"
                value="mall"
                checked={draft.lead_type === "mall"}
                onChange={() => setDraft((v) => ({ ...v, lead_type: "mall" }))}
              />
              {t("sales.leads.type.mall")}
            </label>
          </div>
          <div className="flex items-end">
            <Button type="submit" loading={creating} disabled={!draft.restaurant_name.trim()}>
              {t("rep.leads.add")}
            </Button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-2 rounded-xl border border-black/10 bg-paper p-3 sm:grid-cols-2 md:grid-cols-4">
        <select
          value={statusFilter}
          onChange={(e) => {
            const next = e.target.value;
            const q = new URLSearchParams(searchParams?.toString() || "");
            if (next) q.set("status", next);
            else q.delete("status");
            q.delete("new");
            const href = q.toString() ? `/rep/leads?${q.toString()}` : "/rep/leads";
            router.replace(href);
          }}
          className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink"
        >
          <option value="">{t("rep.leads.filter.status")}</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {t(`sales.lead.status.${status}`)}
            </option>
          ))}
        </select>
      </div>

      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : leads.length === 0 ? (
        <p className="rounded-xl border border-dashed border-black/10 bg-paper px-4 py-6 text-center text-sm text-graphite">{t("rep.leads.empty")}</p>
      ) : (
        <div className="space-y-2">
          {leads.map((lead) => (
            <div key={lead.id} className="rounded-xl border border-black/10 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-ink">{lead.restaurant_name}</p>
                    {lead.lead_type === "mall" ? (
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                        {t("sales.leads.type.mall")}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm text-graphite">{lead.contact_name || lead.phone || "—"}</p>
                  {lead.converted_owner_id ? (
                    <Link
                      href={`${clientsBasePath}/${lead.converted_owner_id}`}
                      className="mt-1 inline-flex text-xs font-medium text-ink underline-offset-2 hover:underline"
                    >
                      {t("sales.lead.convert.viewClient")}
                    </Link>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-black/10 bg-mist px-2 py-1 text-xs text-ink">
                    {t(`sales.lead.status.${lead.status}`)}
                  </span>
                  <select
                    value={lead.status}
                    onChange={(e) => updateStatus(lead, e.target.value)}
                    disabled={savingId === lead.id}
                    className="h-9 rounded-xl border border-black/10 bg-white px-2 text-xs text-ink"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {t(`sales.lead.status.${status}`)}
                      </option>
                    ))}
                  </select>
                  {lead.status !== "lost" ? (
                    <Button type="button" size="sm" variant="danger" loading={savingId === lead.id} onClick={() => updateStatus(lead, "lost")}>
                      {t("rep.leads.lost")}
                    </Button>
                  ) : null}
                  {lead.status === "won" && !lead.converted_owner_id ? (
                    <Button type="button" size="sm" variant="secondary" onClick={() => openConvertModal(lead)}>
                      {t("rep.leads.convert.open")}
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {convertModalOpen && convertingLead ? (
        <ConvertLeadModal
          lead={convertingLead}
          loadPlans={() => menuApi.getSalesRepPlans()}
          convertFn={(id, body) => menuApi.convertSalesRepLead(id, body)}
          onClose={() => {
            setConvertModalOpen(false);
            setConvertingLead(null);
          }}
          onSuccess={() => {
            setConvertModalOpen(false);
            setConvertingLead(null);
            pushToast({ variant: "success", message: t("rep.leads.convert.success") });
            load();
            router.push("/rep/clients");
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
