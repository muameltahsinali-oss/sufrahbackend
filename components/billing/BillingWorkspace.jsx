"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "../ui/Card";
import { cn } from "../ui/cn";
import BillingPlanPricing from "./BillingPlanPricing";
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
import { filterAssignablePlans, filterMallPlans, effectiveMallPlanSlug } from "../../lib/saas/planTiers";
import { TRIAL_DAYS, MALL_PLAN_LIMITS, mallPlanLabel } from "../../lib/saas/planContract";
import { useI18n } from "../../lib/i18n/useI18n";
import { formatAdminMinorUnits } from "../../lib/currencyFormat";
import { setAuthUser } from "../../lib/authSession";
import { formatBillingError } from "../../lib/billing/billingErrors";

const BILLING_PAYMENT_STORAGE_KEY = "tawlah_billing_payment_id";

function StatusPill({ tone, children }) {
  const tones = {
    sky: "border-sky-200 bg-sky-50 text-sky-950",
    amber: "border-amber-200 bg-amber-50 text-amber-950",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-950",
    brand: "border-brand/20 bg-brand/5 text-brand",
  };
  return (
    <span className={cn("inline-flex rounded-full border px-3 py-1 text-xs font-semibold", tones[tone] || tones.sky)}>
      {children}
    </span>
  );
}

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
            setError(formatBillingError(e?.message, t));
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
          audience === "owner"
            ? filterAssignablePlans(Array.isArray(list) ? list : [])
            : filterMallPlans(Array.isArray(list) ? list : []);
        if (!cancelled) setPlans(Array.isArray(filtered) ? filtered : []);
      } catch (e) {
        if (!cancelled) {
          setPlans([]);
          if (e?.status !== 503) setError(formatBillingError(e?.message, t));
        }
      } finally {
        if (!cancelled) setLoadingPlans(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [audience, t]);

  useEffect(() => {
    if (!tawlahPaymentIdParam && !orderIdParam && !legacyPaymentIdParam) {
      try {
        if (!sessionStorage.getItem(BILLING_PAYMENT_STORAGE_KEY)) return;
      } catch {
        return;
      }
    }

    void resolveReturnPolling();
    const pollTimer = pollRef.current;
    return () => {
      if (pollTimer) clearTimeout(pollTimer);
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
      setError(formatBillingError(e?.message, t));
      setCheckoutPlanId(null);
    }
  }

  const isMallAudience = audience === "mall_owner";
  const current = isMallAudience
    ? effectiveMallPlanSlug(user)
    : String(user?.plan || "starter").toLowerCase();
  const eff = effectivePlan(user);
  const mallLimits = MALL_PLAN_LIMITS[current] || MALL_PLAN_LIMITS.mall_basic;
  const limits = PLAN_LIMITS[eff] || PLAN_LIMITS.starter;
  const loc = locale === "ar" ? "ar" : "en";
  const trialing = isTrialing(user);
  const daysLeft = trialDaysLeft(user);
  const entitled = isEntitled(user);
  const formatLimit = (n) =>
    Number(n) >= 999 ? (isAr ? "غير محدود" : "Unlimited") : String(n ?? 0);
  const limitMenus = isMallAudience
    ? formatLimit(mallLimits.maxRestaurants)
    : Number(limits.maxMenus) >= 999
      ? isAr
        ? "غير محدود"
        : "Unlimited"
      : String(limits.maxMenus ?? 1);
  const limitItems = isMallAudience
    ? formatLimit(mallLimits.maxPromotions)
    : Number(limits.maxItems) || 0;
  const limitTemplates = isMallAudience
    ? formatLimit(mallLimits.maxCategories)
    : Array.isArray(limits.templates)
      ? String(limits.templates.length)
      : eff === "growth"
        ? isAr
          ? "الكل"
          : "All"
        : "—";
  const limitsText = isMallAudience
    ? isAr
      ? `الحدود: ${limitMenus} مطعم، ${limitItems} عرض، ${limitTemplates} تصنيف.`
      : `Limits: ${limitMenus} restaurants, ${limitItems} promotions, ${limitTemplates} categories.`
    : t("billing.limits", {
        menus: limitMenus,
        items: Number(limitItems).toLocaleString(loc === "ar" ? "ar-IQ" : "en-US"),
        templates: limitTemplates,
      });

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
        highlight: isMallAudience ? slug === "mall_pro" : slug === "growth",
        interval,
      };
    });
  }, [plans, loc, isMallAudience]);

  const subscriptionStatus = String(user?.subscription_status || "active");

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">{t("billing.title")}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
          {audience === "mall_owner" ? t("billing.mallSubtitle") : t("billing.subtitle")}
        </p>
      </header>

      <Card className="overflow-hidden border-zinc-200/80 shadow-soft">
        <CardContent className="p-0">
          <div className="grid gap-0 lg:grid-cols-[1fr_auto]">
            <div className="border-b border-zinc-100 p-5 sm:p-6 lg:border-b-0 lg:border-e">
              <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{t("billing.current")}</div>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="text-2xl font-bold text-zinc-900">
                  {hydrated ? (isMallAudience ? mallPlanLabel(current, isAr) : planLabel(current)) : "—"}
                </span>
                <StatusPill tone={entitled ? "emerald" : trialing ? "sky" : "amber"}>{subscriptionStatus}</StatusPill>
              </div>
              <p className="mt-3 text-sm text-zinc-600">{limitsText}</p>
            </div>
            <div className="flex flex-col justify-center gap-2 bg-zinc-50/80 p-5 sm:p-6">
              {expiredReason && !entitled ? (
                <StatusPill tone="amber">{t("billing.status.expired")}</StatusPill>
              ) : null}
              {trialing ? (
                <StatusPill tone="sky">
                  {isMallAudience
                    ? t("billing.status.trial.mall", { days: daysLeft ?? "—" })
                    : t("billing.status.trial", { days: daysLeft ?? "—" })}
                </StatusPill>
              ) : null}
              {!trialing && entitled ? (
                <StatusPill tone="emerald">{isAr ? "الاشتراك فعّال" : "Subscription active"}</StatusPill>
              ) : null}
              {!trialing && !entitled && !expiredReason ? (
                <StatusPill tone="amber">{isAr ? "يتطلب اشتراكاً" : "Subscription required"}</StatusPill>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      {expiredReason && !entitled ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">
          {isMallAudience
            ? isAr
              ? `انتهت تجربة ${TRIAL_DAYS} يوم. اختر خطة المول (أساسي / احترافي / مؤسسات) أدناه لتفعيل لوحة المول.`
              : `Your ${TRIAL_DAYS}-day trial has ended. Choose a mall plan (Basic / Pro / Enterprise) below to restore your mall dashboard.`
            : isAr
              ? `انتهت تجربة ${TRIAL_DAYS} يوم. اختر Starter أو Growth أدناه لتفعيل لوحة التحكم والقائمة العامة.`
              : `Your ${TRIAL_DAYS}-day trial has ended. Choose Starter or Growth below to restore your dashboard and public menu.`}
        </div>
      ) : null}

      {polling || pollMessage ? (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">{pollMessage}</div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      <BillingPlanPricing
        audience={audience}
        displayPlans={displayPlans}
        loadingPlans={loadingPlans}
        currentTier={current}
        entitled={entitled}
        checkoutPlanId={checkoutPlanId}
        polling={polling}
        onCheckout={(planId) => void onCheckout(planId)}
        isAr={isAr}
        t={t}
      />
    </div>
  );
}
