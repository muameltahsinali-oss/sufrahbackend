"use client";

import { useEffect, useMemo, useState } from "react";
import { filterAssignablePlans } from "../../lib/admin/planPicker";
import { assignablePlanLabel } from "../../lib/saas/planTiers";
import { useI18n } from "../../lib/i18n/useI18n";
import { Button } from "../ui/Button";
import { FloatingInput } from "../ui/FloatingInput";

const PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;

function normalizePhone(value) {
  const cleaned = String(value || "").trim().replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
}

export function ConvertLeadModal({ lead, onClose, onSuccess, convertFn, loadPlans }) {
  const { t, locale } = useI18n();
  const isMall = lead?.lead_type === "mall";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [plans, setPlans] = useState([]);
  const [name, setName] = useState(lead?.restaurant_name || lead?.contact_name || "");
  const [phone, setPhone] = useState(lead?.phone || "");
  const [planId, setPlanId] = useState("");
  const [activateSubscription, setActivateSubscription] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await loadPlans();
        const list = filterAssignablePlans(Array.isArray(res?.data) ? res.data : []);
        const active = list.filter((p) => p.is_active !== false);
        const mallPlans = active.filter((p) => String(p?.slug || "").toLowerCase().includes("mall"));
        const next = isMall ? (mallPlans.length > 0 ? mallPlans : active) : active;
        if (!cancelled) setPlans(next);
      } catch {
        if (!cancelled) setPlans([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadPlans, isMall]);

  const normalizedPhone = useMemo(() => normalizePhone(phone), [phone]);
  const phoneValid = !normalizedPhone || PHONE_REGEX.test(normalizedPhone);
  const canSubmit =
    name.trim().length >= 2 && normalizedPhone && phoneValid && (!activateSubscription || Boolean(planId));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit || loading) return;
    setLoading(true);
    setError("");
    try {
      const payload = {
        name: name.trim(),
        owner_name: name.trim(),
      };
      if (normalizedPhone) {
        payload.phone = normalizedPhone;
        payload.owner_phone = normalizedPhone;
      }
      if (activateSubscription && planId) {
        payload.plan_id = Number(planId);
        payload.activate_subscription = true;
      } else if (isMall && planId) {
        payload.plan_id = Number(planId);
        payload.activate_subscription = Boolean(planId);
      }
      await convertFn(lead.id, payload);
      onSuccess();
    } catch (err) {
      setError(err?.message || t("sales.lead.convert.error"));
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-semibold text-ink">
          {isMall ? t("sales.lead.convert.mallTitle") : t("sales.lead.convert.title")}
        </h2>
        <p className="mt-1 text-sm text-graphite">
          {t("sales.lead.convert.desc", { name: lead?.restaurant_name || "—" })}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <FloatingInput
            id="convert-lead-name"
            label={t("sales.lead.convert.name")}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <FloatingInput
            id="convert-lead-phone"
            type="tel"
            inputMode="tel"
            label={t("sales.lead.convert.phone")}
            placeholder="+9647xxxxxxxxx"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <div className="space-y-3">
            <label className="block text-sm font-medium text-ink">{t("sales.lead.convert.plan")}</label>
            {!isMall ? (
              <label className="inline-flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={activateSubscription}
                  onChange={(e) => {
                    setActivateSubscription(e.target.checked);
                    if (!e.target.checked) setPlanId("");
                  }}
                />
                {t("sales.lead.convert.activateNow")}
              </label>
            ) : null}
            {(isMall || activateSubscription) && plans.length > 0 ? (
              <div className="grid gap-2">
                {isMall ? (
                  <div
                    role="button"
                    tabIndex={0}
                    className={`cursor-pointer rounded-xl border p-3 transition-all ${
                      !planId ? "border-ink bg-mist shadow-sm" : "border-black/10 hover:border-black/30"
                    }`}
                    onClick={() => setPlanId("")}
                    onKeyDown={(e) => e.key === "Enter" && setPlanId("")}
                  >
                    <p className="font-medium text-ink">{t("sales.lead.convert.manualActivation")}</p>
                    <p className="text-xs text-graphite">{t("sales.lead.convert.manualActivationHint")}</p>
                  </div>
                ) : null}
                {plans.map((p) => (
                  <div
                    key={p.id}
                    role="button"
                    tabIndex={0}
                    className={`cursor-pointer rounded-xl border p-3 transition-all ${
                      Number(planId) === p.id ? "border-ink bg-mist shadow-sm" : "border-black/10 hover:border-black/30"
                    }`}
                    onClick={() => {
                      setPlanId(String(p.id));
                      if (!isMall) setActivateSubscription(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setPlanId(String(p.id));
                        if (!isMall) setActivateSubscription(true);
                      }
                    }}
                  >
                    <p className="font-medium text-ink">
                      {assignablePlanLabel(p, locale === "ar")}
                      {p.interval ? ` (${p.interval})` : ""}
                    </p>
                    {p.price != null ? (
                      <p className="text-xs text-graphite">
                        ${p.price}
                        {p.interval ? ` / ${p.interval}` : ""}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-900">
              {error}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-3 border-t border-black/10 pt-4">
            <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={loading} disabled={!canSubmit}>
              {isMall ? t("sales.lead.convert.mallSubmit") : t("sales.lead.convert.submit")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
