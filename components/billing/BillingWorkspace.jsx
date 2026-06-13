"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";
import { billingApi } from "../../features/billing/billing.api";
import { menuApi } from "../../features/menu/menu.api";
import { useUserPlanStore } from "../../store/userPlanStore";
import {
  effectivePlan,
  isEntitled,
  isTrialing,
  planLabel,
  PLAN_LIMITS,
  subscriptionPatchFromApiUser,
  trialDaysLeft,
} from "../../lib/permissions";
import { filterAssignablePlans } from "../../lib/saas/planTiers";
import { TRIAL_DAYS } from "../../lib/saas/planContract";
import { useI18n } from "../../lib/i18n/useI18n";
import { formatAdminMinorUnits } from "../../lib/currencyFormat";
import { setAuthUser } from "../../lib/authSession";

const BILLING_PAYMENT_STORAGE_KEY = "tawlah_billing_payment_id";

/**
 * Shared owner / mall_owner billing UI (same checkout engine).
 *
 * @param {object} props
 * @param {'owner'|'mall_owner'} props.audience
 * @param {string} props.returnPath - path for redirect query cleanup
 */
export default function BillingWorkspace({ audience, returnPath }) {
  const { t, locale, isAr } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useUserPlanStore((s) => s.hydrated);
  const hydrate = useUserPlanStore((s) => s.hydrate);
  const user = useUserPlanStore((s) => s.user);
  const setFromApiUser = useUserPlanStore((s) => s.setFromApiUser);

  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [checkoutPlanId, setCheckoutPlanId] = useState(null);
  const [error, setError] = useState("");
  const [polling, setPolling] = useState(false);
  const [pollMessage, setPollMessage] = useState("");
  const pollRef = useRef(null);

  const expiredReason = searchParams.get("reason") === "expired";
  const tawlahPaymentIdParam = searchParams.get("tawlah_payment_id");
  const orderIdParam = searchParams.get("order_id");
  const legacyPaymentIdParam = searchParams.get("payment_id");

  const clearBillingReturnState = useCallback(() => {
    try {
      sessionStorage.removeItem(BILLING_PAYMENT_STORAGE_KEY);
    } catch {
      // ignore
    }
    router.replace(returnPath);
  }, [returnPath, router]);

  const refreshMe = useCallback(async () => {
    const res = await menuApi.getMe();
    const apiUser = res?.data?.user ?? res?.user;
    if (apiUser) {
      const patch = subscriptionPatchFromApiUser(apiUser);
      setAuthUser({ ...apiUser, ...patch });
      setFromApiUser(apiUser);
    }
  }, [setFromApiUser]);

  const pollPayment = useCallback(
    async (fetchStatus) => {
      setPolling(true);
      setPollMessage(t("billing.processing"));
      setError("");

      try {
        const maxAttempts = 30;
        for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
          try {
            const res = await fetchStatus();
            const data = res?.data ?? res;
            const status = String(data?.status || "").toLowerCase();
            const gatewayStatus = String(data?.gateway_status || "").toLowerCase();
            const billingApplied = Boolean(data?.billing_applied);

            if (billingApplied || status === "succeeded") {
              await refreshMe();
              setPollMessage(t("billing.success"));
              clearBillingReturnState();
              return;
            }

            const terminalFailure =
              status === "failed" ||
              status === "expired" ||
              status === "cancelled" ||
              gatewayStatus === "failed" ||
              gatewayStatus === "declined" ||
              gatewayStatus === "expired" ||
              gatewayStatus === "revoked";

            if (terminalFailure) {
              setPollMessage("");
              setError(t("billing.failed"));
              clearBillingReturnState();
              return;
            }
          } catch (e) {
            setPollMessage("");
            setError(e?.message || t("billing.failed"));
            clearBillingReturnState();
            return;
          }

          await new Promise((r) => setTimeout(r, 2000));
        }

        setPollMessage("");
        setError(t("billing.pendingTimeout"));
        clearBillingReturnState();
      } finally {
        setPolling(false);
      }
    },
    [clearBillingReturnState, refreshMe, t],
  );

  const resolveReturnPolling = useCallback(async () => {
    if (tawlahPaymentIdParam) {
      await pollPayment(() => billingApi.getCheckout(tawlahPaymentIdParam));
      return;
    }

    let storedPaymentId = null;
    try {
      storedPaymentId = sessionStorage.getItem(BILLING_PAYMENT_STORAGE_KEY);
    } catch {
      storedPaymentId = null;
    }

    if (storedPaymentId) {
      await pollPayment(() => billingApi.getCheckout(storedPaymentId));
      return;
    }

    if (orderIdParam) {
      await pollPayment(() => billingApi.getCheckoutByOrder(orderIdParam));
      return;
    }

    if (legacyPaymentIdParam && /^\d+$/.test(legacyPaymentIdParam) && legacyPaymentIdParam.length <= 10) {
      await pollPayment(() => billingApi.getCheckout(legacyPaymentIdParam));
    }
  }, [legacyPaymentIdParam, orderIdParam, pollPayment, tawlahPaymentIdParam]);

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
        const filtered =
          audience === "owner" ? filterAssignablePlans(Array.isArray(list) ? list : []) : list;
        if (!cancelled) setPlans(Array.isArray(filtered) ? filtered : []);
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
  }, [audience]);

  useEffect(() => {
    if (!tawlahPaymentIdParam && !orderIdParam && !legacyPaymentIdParam) {
      try {
        if (!sessionStorage.getItem(BILLING_PAYMENT_STORAGE_KEY)) return;
      } catch {
        return;
      }
    }

    void resolveReturnPolling();
    return () => {
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, [legacyPaymentIdParam, orderIdParam, resolveReturnPolling, tawlahPaymentIdParam]);

  async function onCheckout(planId) {
    setCheckoutPlanId(planId);
    setError("");
    try {
      const res = await billingApi.createCheckout({ plan_id: planId });
      const paymentId = res?.data?.payment_id ?? res?.payment_id;
      try {
        if (paymentId != null) {
          sessionStorage.setItem(BILLING_PAYMENT_STORAGE_KEY, String(paymentId));
        }
      } catch {
        // ignore
      }
      const payUrl = res?.data?.pay_url ?? res?.pay_url;
      if (!payUrl) throw new Error(t("billing.failed"));
      window.location.href = payUrl;
    } catch (e) {
      setError(e?.message || t("billing.failed"));
      setCheckoutPlanId(null);
    }
  }

  const current = String(user?.plan || "starter").toLowerCase();
  const eff = effectivePlan(user);
  const limits = PLAN_LIMITS[eff] || PLAN_LIMITS.starter;
  const loc = locale === "ar" ? "ar" : "en";
  const trialing = isTrialing(user);
  const daysLeft = trialDaysLeft(user);
  const entitled = isEntitled(user);
  const limitMenus =
    Number(limits.maxMenus) >= 999
      ? isAr
        ? "غير محدود"
        : "Unlimited"
      : String(limits.maxMenus ?? 1);
  const limitItems = Number(limits.maxItems) || 0;
  const limitTemplates = Array.isArray(limits.templates)
    ? String(limits.templates.length)
    : eff === "growth"
      ? isAr
        ? "الكل"
        : "All"
      : "—";

  const displayPlans = useMemo(() => {
    return plans.map((plan) => {
      const slug = String(plan.slug || "").toLowerCase();
      const priceMinor = Number(plan.price_cents) || 0;
      const interval = String(plan.interval || "year").toLowerCase();
      return {
        id: plan.id,
        tier: slug,
        slug,
        name: plan.name,
        price: formatAdminMinorUnits(priceMinor, plan.currency || "IQD", loc),
        purchasable: priceMinor > 0,
        highlight: slug === "growth",
        interval,
      };
    });
  }, [plans, loc]);

  const periodLabel =
    displayPlans[0]?.interval === "year"
      ? isAr
        ? "/سنوياً"
        : "/year"
      : t("billing.perMonth");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">{t("billing.title")}</h1>
        <p className="mt-1 text-sm text-zinc-600">
          {audience === "mall_owner" ? t("billing.mallSubtitle") : t("billing.subtitle")}
        </p>
      </div>

      {expiredReason && !entitled ? (
        <Card className="border-amber-300 bg-amber-50">
          <CardContent className="pt-6 text-sm text-amber-950">
            {isAr
              ? `انتهت تجربة ${TRIAL_DAYS} يوم. اشترك في Starter أو Growth لتفعيل لوحة التحكم والقائمة العامة.`
              : `Your ${TRIAL_DAYS}-day trial has ended. Subscribe to Starter or Growth to restore your dashboard and public menu.`}
          </CardContent>
        </Card>
      ) : null}

      {trialing ? (
        <Card className="border-sky-200 bg-sky-50/80">
          <CardContent className="pt-6 text-sm text-sky-950">
            {isAr
              ? `تجربة Starter: ${daysLeft ?? "—"} يوم متبقٍ.`
              : `Starter trial: ${daysLeft ?? "—"} day${daysLeft === 1 ? "" : "s"} remaining.`}
          </CardContent>
        </Card>
      ) : null}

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
              menus: limitMenus,
              items: Number(limitItems).toLocaleString(loc === "ar" ? "ar-IQ" : "en-US"),
              templates: limitTemplates,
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
            const active = entitled && (current === p.tier || current === p.slug);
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
                    <span className="text-sm text-zinc-500">{periodLabel}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  {p.purchasable ? (
                    <Button
                      type="button"
                      className="w-full"
                      loading={checkoutPlanId === p.id}
                      disabled={(active && entitled) || polling}
                      onClick={() => void onCheckout(p.id)}
                    >
                      {active && entitled ? t("billing.currentBtn") : t("billing.payNow")}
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
