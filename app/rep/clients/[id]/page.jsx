"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { menuApi } from "../../../../features/menu/menu.api";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { Button } from "../../../../components/ui/Button";
import { FloatingInput } from "../../../../components/ui/FloatingInput";

export default function RepClientDetailsPage() {
  const { t } = useI18n();
  const params = useParams();
  const ownerId = useMemo(() => Number(params?.id || 0), [params]);
  const [clients, setClients] = useState([]);
  const [preview, setPreview] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [issuing, setIssuing] = useState(false);
  const [discountDraft, setDiscountDraft] = useState({
    code: "",
    type: "percent",
    value_percent: "10",
    value_cents: "",
  });

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [clientsRes, previewRes, polRes] = await Promise.all([
          menuApi.getSalesRepClients(),
          menuApi.getSalesRepOwnerMenuPreview(ownerId),
          menuApi.getSalesRepPolicy(),
        ]);
        setClients(Array.isArray(clientsRes?.data) ? clientsRes.data : []);
        setPreview(previewRes?.data || null);
        setPolicy(polRes?.data || null);
      } catch (e) {
        setError(e?.message || t("rep.error.load"));
      } finally {
        setLoading(false);
      }
    })();
  }, [ownerId, t]);

  const client = useMemo(() => clients.find((it) => Number(it.id) === ownerId) || null, [clients, ownerId]);

  async function issueDiscount(e) {
    e.preventDefault();
    if (issuing || !client) return;
    setIssuing(true);
    setError("");
    try {
      const body = {
        owner_user_id: client.id,
        code: discountDraft.code.trim(),
        type: discountDraft.type,
      };
      if (discountDraft.type === "percent") {
        body.value_percent = Number(discountDraft.value_percent || 0);
      } else {
        body.value_cents = Number(discountDraft.value_cents || 0);
      }
      await menuApi.repIssueDiscountCode(body);
      setDiscountDraft({ code: "", type: "percent", value_percent: "10", value_cents: "" });
    } catch (e) {
      setError(e?.message || t("rep.create.error"));
    } finally {
      setIssuing(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("rep.client.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{client?.name || "—"}</p>
      </div>
      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? <p className="text-sm text-graphite">{t("common.loading")}</p> : null}

      {!loading && client ? (
        <>
          <div className="rounded-xl border border-black/10 bg-white p-4">
            <p className="text-sm text-graphite">{t("rep.client.menuPreview")}</p>
            {preview?.preview_url ? (
              <div className="mt-2 flex flex-wrap gap-2">
                <a href={preview.preview_url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center rounded-xl border border-black/10 bg-white px-3 text-sm font-semibold text-ink shadow-sm hover:bg-mist">
                  {t("rep.client.openMenu")}
                </a>
              </div>
            ) : (
              <p className="mt-2 text-sm text-graphite">{t("rep.client.noMenu")}</p>
            )}
          </div>

          {policy?.can_issue_discounts ? (
            <form onSubmit={issueDiscount} className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-2">
              <FloatingInput id="discount-code" label="Code" value={discountDraft.code} onChange={(e) => setDiscountDraft((v) => ({ ...v, code: e.target.value }))} />
              <select value={discountDraft.type} onChange={(e) => setDiscountDraft((v) => ({ ...v, type: e.target.value }))} className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink">
                <option value="percent">Percent</option>
                <option value="fixed">Fixed</option>
              </select>
              {discountDraft.type === "percent" ? (
                <FloatingInput id="discount-percent" type="number" label="% value" value={discountDraft.value_percent} onChange={(e) => setDiscountDraft((v) => ({ ...v, value_percent: e.target.value }))} />
              ) : (
                <FloatingInput id="discount-fixed" type="number" label="Value (cents)" value={discountDraft.value_cents} onChange={(e) => setDiscountDraft((v) => ({ ...v, value_cents: e.target.value }))} />
              )}
              <div className="md:col-span-2">
                <Button type="submit" loading={issuing} disabled={!discountDraft.code.trim()}>
                  {t("rep.policy.discount")}
                </Button>
              </div>
            </form>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
