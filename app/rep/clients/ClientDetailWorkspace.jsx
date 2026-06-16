"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { menuApi } from "../../../features/menu/menu.api";
import { salesApi } from "../../../features/sales/sales.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { useToastStore } from "../../../components/ui/toastStore";
import { setImpersonationSession } from "../../../lib/actingOwner";
import { crmApi } from "../../../features/crm/crm.api";

export default function ClientDetailWorkspace({ mode = "rep", ownerId }) {
  const isManagerMode = String(mode || "").toLowerCase() === "manager";
  const clientsBasePath = isManagerMode ? "/sales/clients" : "/rep/clients";
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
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
          isManagerMode ? salesApi.listOwners() : menuApi.getSalesRepClients(),
          isManagerMode
            ? salesApi.getOwnerMenuPreview(ownerId)
            : menuApi.getSalesRepOwnerMenuPreview(ownerId),
          isManagerMode
            ? Promise.resolve({ data: { can_issue_discounts: true, discount_limit_percent: 100 } })
            : menuApi.getSalesRepPolicy(),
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
  }, [ownerId, isManagerMode, t]);

  const client = useMemo(() => clients.find((it) => Number(it.id) === ownerId) || null, [clients, ownerId]);

  async function handleManageMenu(e) {
    if (e) e.preventDefault();
    const id = String(client?.id || ownerId);
    try {
      if (!isManagerMode) {
        const res = await crmApi.startImpersonation(id);
        setImpersonationSession({ ownerId: res?.data?.owner?.id || id, token: res?.data?.token });
      } else {
        setImpersonationSession({ ownerId: id });
      }
      window.location.href = `/dashboard/menu?ownerId=${encodeURIComponent(id)}`;
    } catch (err) {
      pushToast({ variant: "danger", message: err?.message || t("rep.error.load") });
    }
  }

  async function issueDiscount(e) {
    e.preventDefault();
    if (issuing || !client || isManagerMode) return;
    setIssuing(true);
    setError("");
    try {
      const limitPercent = Number(policy?.discount_limit_percent || 0);
      const requestedPercent = Number(discountDraft.value_percent || 0);
      if (discountDraft.type === "percent" && limitPercent > 0 && requestedPercent > limitPercent) {
        const message = t("rep.client.discount.limitWarning", { limit: limitPercent });
        setError(message);
        pushToast({ variant: "danger", message });
        setIssuing(false);
        return;
      }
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
      pushToast({ variant: "success", message: t("rep.client.discount.success") });
      setDiscountDraft({ code: "", type: "percent", value_percent: "10", value_cents: "" });
    } catch (e) {
      const message = e?.message || t("rep.create.error");
      setError(message);
      pushToast({ variant: "danger", message });
    } finally {
      setIssuing(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-ink">
            {isManagerMode ? t("sales.clients.detail.title") : t("rep.client.title")}
          </h1>
          <p className="mt-1 text-sm text-graphite">{client?.name || "—"}</p>
        </div>
        <Link
          href={clientsBasePath}
          className="inline-flex min-h-10 items-center rounded-xl border border-black/10 bg-white px-3 text-sm font-semibold text-ink shadow-sm hover:bg-mist"
        >
          {t("common.back")}
        </Link>
      </div>

      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}
      {loading ? <p className="text-sm text-graphite">{t("common.loading")}</p> : null}

      {!loading && client ? (
        <>
          {client.source_lead_id ? (
            <div className="rounded-xl border border-black/10 bg-mist/30 px-4 py-2 text-sm text-ink">
              {t("sales.lead.convert.fromLead", { id: client.source_lead_id })}
            </div>
          ) : null}

          <div className="rounded-xl border border-black/10 bg-white p-4">
            <p className="text-sm text-graphite">{t("rep.client.menuPreview")}</p>
            {preview?.preview_url ? (
              <div className="mt-2 flex flex-wrap gap-2">
                <a
                  href={preview.preview_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center rounded-xl border border-black/10 bg-white px-3 text-sm font-semibold text-ink shadow-sm hover:bg-mist"
                >
                  {t("rep.client.openMenu")}
                </a>
                <a
                  href={`/dashboard/menu?ownerId=${encodeURIComponent(String(client.id))}`}
                  className="inline-flex min-h-10 items-center rounded-xl border border-black/10 bg-white px-3 text-sm font-semibold text-ink shadow-sm hover:bg-mist"
                  onClick={handleManageMenu}
                >
                  {t("rep.nav.manageMenu")}
                </a>
              </div>
            ) : (
              <p className="mt-2 text-sm text-graphite">{t("rep.client.noMenu")}</p>
            )}
          </div>

          {!isManagerMode && policy?.can_issue_discounts ? (
            <form onSubmit={issueDiscount} className="grid gap-3 rounded-xl border border-black/10 bg-paper p-3 md:grid-cols-2">
              <FloatingInput
                id="discount-code"
                label={t("rep.client.discount.code")}
                value={discountDraft.code}
                onChange={(e) => setDiscountDraft((v) => ({ ...v, code: e.target.value }))}
              />
              <select
                value={discountDraft.type}
                onChange={(e) => setDiscountDraft((v) => ({ ...v, type: e.target.value }))}
                className="h-11 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink"
              >
                <option value="percent">{t("rep.client.discount.type.percent")}</option>
                <option value="fixed">{t("rep.client.discount.type.fixed")}</option>
              </select>
              {discountDraft.type === "percent" ? (
                <FloatingInput
                  id="discount-percent"
                  type="number"
                  label={t("rep.client.discount.valuePercent")}
                  value={discountDraft.value_percent}
                  onChange={(e) => setDiscountDraft((v) => ({ ...v, value_percent: e.target.value }))}
                />
              ) : (
                <FloatingInput
                  id="discount-fixed"
                  type="number"
                  label={t("rep.client.discount.valueCents")}
                  value={discountDraft.value_cents}
                  onChange={(e) => setDiscountDraft((v) => ({ ...v, value_cents: e.target.value }))}
                />
              )}
              <p className="text-xs text-graphite md:col-span-2">
                {t("rep.client.discount.limitHint", { limit: Number(policy?.discount_limit_percent || 0) })}
              </p>
              <div className="md:col-span-2">
                <Button type="submit" loading={issuing} disabled={!discountDraft.code.trim()}>
                  {t("rep.policy.discount")}
                </Button>
              </div>
            </form>
          ) : null}
        </>
      ) : !loading ? (
        <p className="text-sm text-graphite">{t("rep.clients.empty")}</p>
      ) : null}
    </div>
  );
}
