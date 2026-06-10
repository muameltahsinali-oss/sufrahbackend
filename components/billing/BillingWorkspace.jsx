"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";
import { billingApi } from "../../features/billing/billing.api";
import { menuApi } from "../../features/menu/menu.api";
import { useUserPlanStore } from "../../store/userPlanStore";
import { planLabel, PLAN_LIMITS, effectivePlan } from "../../lib/permissions";
import { useI18n } from "../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../lib/currencyFormat";
import { setAuthUser } from "../../lib/authSession";

/**
 * Shared owner / mall_owner billing UI (same checkout engine).
 *
 * @param {object} props
 * @param {'owner'|'mall_owner'} props.audience
 * @param {string} props.returnPath - path for redirect query cleanup
 */
export default function BillingWorkspace({ audience, returnPath }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useUserPlanStore((s) => s.hydrated);
  const hydrate = useUserPlanStore((s) => s.hydrate);
  const user = useUserPlanStore((s) => s.user);
  const setUser = useUserPlanStore((s) => s.setUser);

  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [checkoutPlanId, setCheckoutPlanId] = useState(null);
  const [error, setError] = useState("");
  const [polling, setPolling] = useState(false);
  const [pollMessage, setPollMessage] = useState("");
  const pollRef = useRef(null);

  const paymentIdParam = searchParams.get("payment_id");

  const refreshMe = useCallback(async () => {
    const res = await menuApi.getMe();
    const apiUser = res?.data?.user ?? res?.user;
    if (apiUser) {
      setAuthUser(apiUser);
      setUser({
        plan: apiUser.plan,
        subscription_status: apiUser.subscription_status,
      });
    }
  }, [setUser]);

  const pollPayment = useCallback(
    async (paymentId) => {
      setPolling(true);
      setPollMessage(t("billing.processing"));
      setError("");

      const maxAttempts = 30;
      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        try {
          const res = await billingApi.getCheckout(paymentId);
          const data = res?.data ?? res;
          const status = String(data?.status || "").toLowerCase();
          const billingApplied = Boolean(data?.billing_applied);

          if (billingApplied || status === "succeeded") {
            await refreshMe();
            setPollMessage(t("billing.success"));
            router.replace(returnPath);
            return;
          }

          if (status === "failed" || status === "expired" || status === "cancelled") {
            setPollMessage("");
            setError(t("billing.failed"));
            router.replace(returnPath);
            return;
          }
        } catch (e) {
          setError(e?.message || t("billing.failed"));
          break;
        }

        await new Promise((r) => setTimeout(r, 2000));
      }

      setPollMessage(t("billing.processing"));
      setError(t("billing.pendingTimeout"));
      setPolling(false);
    },
    [refreshMe, returnPath, router, t],
  );

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingPlans(true);
      setError("");
      try {
        const res = await billingApi.listPlans();
        const list = res?.data ?? [];
        if (!cancelled) setPlans(Array.isArray(list) ? list : []);
      } catch (e) {
        if (!cancelled) {
          setPlans([]);
          if (e?.status !== 503) setError(e?.message || "Error");
        }
      } finally {
        if (!cancelled) setLoadingPlans(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!paymentIdParam) return;
    void pollPayment(paymentIdParam);
    return () => {
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, [paymentIdParam, pollPayment]);

  async function onCheckout(planId) {
    setCheckoutPlanId(planId);
    setError("");
    try {
      const res = await billingApi.createCheckout({ plan_id: planId });
      const payUrl = res?.data?.pay_url ?? res?.pay_url;
      if (!payUrl) throw new Error(t("billing.failed"));
      window.location.href = payUrl;
    } catch (e) {
      setError(e?.message || t("billing.failed"));
      setCheckoutPlanId(null);
    }
  }

  const current = String(user?.plan || "free").toLowerCase();
  const eff = effectivePlan(user);
  const limits = PLAN_LIMITS[eff] || PLAN_LIMITS.free;
  const loc = locale === "ar" ? "ar" : "en";

  const displayPlans = useMemo(() => {
    return plans.map((plan) => {
      const slug = String(plan.slug || "").toLowerCase();
      const tier = slug.includes("mall")
        ? slug.replace("mall_", "mall ")
        : slug === "pro"
          ? "pro"
          : slug;
      const priceMajor = plan.price_cents ? plan.price_cents / 100 : 0;
      return {
        id: plan.id,
        tier,
        slug,
        name: plan.name,
        price: formatMenuCurrency(priceMajor, plan.currency || "IQD", loc),
        purchasable: priceMajor > 0,
        highlight: slug === "pro" || slug === "mall_pro",
      };
    });
  }, [plans, loc]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">{t("billing.title")}</h1>
        <p className="mt-1 text-sm text-zinc-600">
          {audience === "mall_owner" ? t("billing.mallSubtitle") : t("billing.subtitle")}
        </p>
      </div>

      {polling || pollMessage ? (
        <Card className="border-sky-200/70 bg-sky-50/50">
          <CardContent className="pt-6 text-sm text-sky-900">{pollMessage}</CardContent>
        </Card>
      ) : null}

      <Card className="border-emerald-200/70 bg-emerald-50/50">
        <CardContent className="pt-6">
          <div className="text-sm font-semibold text-emerald-900">{t("billing.current")}</div>
          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="text-2xl font-semibold text-zinc-900">
              {hydrated ? planLabel(current) : "—"}
            </span>
            <span className="text-sm text-zinc-600">· {String(user?.subscription_status || "active")}</span>
          </div>
          <p className="mt-2 text-sm text-zinc-700">
            {t("billing.limits", {
              menus: limits.maxMenus,
              items: limits.maxItems.toLocaleString(),
              templates: limits.templates.join(", "),
            })}
          </p>
        </CardContent>
      </Card>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {loadingPlans ? (
          <p className="text-sm text-zinc-600">{t("billing.loadingPlans")}</p>
        ) : (
          displayPlans.map((p) => {
            const active = current === p.tier || current === p.slug;
            return (
              <Card
                key={p.id}
                className={cn(
                  "relative overflow-hidden transition-shadow",
                  p.highlight ? "border-zinc-900 shadow-card" : "",
                  active ? "ring-2 ring-emerald-500/50" : "",
                )}
              >
                <CardHeader>
                  <div className="text-sm font-semibold text-zinc-900">{p.name}</div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-semibold tracking-tight text-zinc-900">{p.price}</span>
                    <span className="text-sm text-zinc-500">{t("billing.perMonth")}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  {p.purchasable ? (
                    <Button
                      type="button"
                      className="w-full"
                      loading={checkoutPlanId === p.id}
                      disabled={active || polling}
                      onClick={() => void onCheckout(p.id)}
                    >
                      {active ? t("billing.currentBtn") : t("billing.payNow")}
                    </Button>
                  ) : (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-900">
                      {active ? t("billing.currentBtn") : t("billing.activationOnly")}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
