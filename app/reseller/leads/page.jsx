"use client";

import { useEffect, useMemo, useState } from "react";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";

const PIPELINE = ["lead", "contacted", "negotiation", "waiting", "won", "lost"];

export default function ResellerLeadsPage() {
  const { t } = useI18n();
  const [leads, setLeads] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await resellerApi.listLeads({ q: q || undefined, status: status || undefined });
      setLeads(Array.isArray(res?.data) ? res.data : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const grouped = useMemo(() => {
    const map = Object.fromEntries(PIPELINE.map((s) => [s, []]));
    for (const lead of leads) {
      const key = PIPELINE.includes(lead.status) ? lead.status : "lead";
      map[key].push(lead);
    }
    return map;
  }, [leads]);

  async function onCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    await resellerApi.createLead({ name: name.trim(), phone: phone.trim() || null });
    setName("");
    setPhone("");
    await load();
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-ink">{t("reseller.leads.title")}</h1>
      <form onSubmit={onCreate} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <FloatingInput id="lead-name" label={t("reseller.leads.name")} value={name} onChange={(e) => setName(e.target.value)} />
        <FloatingInput id="lead-phone" label={t("reseller.leads.phone")} value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Button type="submit">{t("reseller.leads.add")}</Button>
      </form>
      <div className="flex flex-wrap gap-2">
        <FloatingInput id="lead-search" label={t("reseller.leads.search")} value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-12 rounded-xl border border-black/10 px-3 text-sm">
          <option value="">{t("reseller.leads.allStatuses")}</option>
          {PIPELINE.map((s) => (
            <option key={s} value={s}>{t(`reseller.leads.status.${s}`)}</option>
          ))}
        </select>
        <Button type="button" variant="secondary" onClick={load}>{t("common.reload")}</Button>
      </div>
      {loading ? <p className="text-sm text-graphite">{t("reseller.loading")}</p> : (
        <div className="grid gap-3 lg:grid-cols-3 xl:grid-cols-6">
          {PIPELINE.map((stage) => (
            <div key={stage} className="rounded-xl border border-black/10 bg-mist/20 p-2">
              <h2 className="mb-2 text-xs font-semibold uppercase text-graphite">{t(`reseller.leads.status.${stage}`)}</h2>
              <ul className="space-y-2">
                {grouped[stage].map((lead) => (
                  <li key={lead.id} className="rounded-lg border border-black/5 bg-white p-2 text-sm">
                    <div className="font-medium">{lead.name}</div>
                    {lead.phone ? <div className="text-xs text-graphite">{lead.phone}</div> : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
