"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

export default function RepLeadsPage() {
  const { t } = useI18n();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(0);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await menuApi.getSalesRepLeads();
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
  }, []);

  async function advanceStatus(lead) {
    const order = ["new", "contacted", "visit_scheduled", "demo_done", "won"];
    const idx = Math.max(0, order.indexOf(lead.status));
    const next = order[Math.min(order.length - 1, idx + 1)];
    setSavingId(lead.id);
    try {
      await menuApi.updateSalesRepLead(lead.id, { status: next });
      await load();
    } finally {
      setSavingId(0);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("rep.leads.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("rep.leads.subtitle")}</p>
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
                  <p className="font-medium text-ink">{lead.restaurant_name}</p>
                  <p className="text-sm text-graphite">{lead.contact_name || lead.phone || "—"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-black/10 bg-mist px-2 py-1 text-xs text-ink">
                    {t(`sales.lead.status.${lead.status}`)}
                  </span>
                  {lead.status !== "won" ? (
                    <Button type="button" size="sm" variant="secondary" loading={savingId === lead.id} onClick={() => advanceStatus(lead)}>
                      {t("common.next")}
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
