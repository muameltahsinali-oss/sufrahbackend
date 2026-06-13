"use client";

import { useMemo } from "react";
import { getPlanCatalog, TRIAL_DAYS } from "../../lib/saas/planCatalog";
import { getAiComparisonRows, getAiFeatureBullets } from "../../lib/saas/aiPlanFeatures";
import { cn } from "../ui/cn";
import { Button } from "../ui/Button";
import { Skeleton } from "../ui/Skeleton";

function CheckIcon({ dark = false }) {
  return (
    <span
      className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
        dark ? "bg-brand/25 text-brand" : "bg-emerald-100 text-emerald-800",
      )}
      aria-hidden
    >
      ✓
    </span>
  );
}

function AiSparkIcon({ dark = false }) {
  return (
    <span
      className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px]",
        dark ? "bg-violet-500/20 text-violet-200" : "bg-violet-100 text-violet-700",
      )}
      aria-hidden
    >
      ✦
    </span>
  );
}

function PlanCardSkeleton() {
  return (
    <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-soft">
      <Skeleton className="h-6 w-28" />
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="mt-6 h-10 w-36" />
      <div className="mt-8 space-y-3 border-t border-zinc-100 pt-6">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-full" />
      </div>
      <Skeleton className="mt-8 h-11 w-full rounded-xl" />
    </div>
  );
}

function ComparisonTable({ title, desc, rows, t, showHint = false }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-soft">
      <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
        <h3 className="text-base font-semibold text-zinc-900">{title}</h3>
        {desc ? <p className="mt-1 text-sm text-zinc-600">{desc}</p> : null}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-100 bg-zinc-50/80 text-start">
              <th className="px-5 py-3 font-semibold text-zinc-700 sm:px-6">{t("billing.compare.feature")}</th>
              <th className="px-4 py-3 text-center font-semibold text-zinc-700">Starter</th>
              <th className="px-4 py-3 text-center font-semibold text-brand">Growth</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={row.key || row.label}
                className={cn("border-b border-zinc-100 last:border-0", index % 2 === 1 && "bg-zinc-50/40")}
              >
                <td className="px-5 py-3 sm:px-6">
                  <div className="font-medium text-zinc-800">{row.label}</div>
                  {showHint && row.hint ? <div className="mt-0.5 text-xs text-zinc-500">{row.hint}</div> : null}
                </td>
                <td className="px-4 py-3 text-center text-zinc-600">{row.starter}</td>
                <td className="px-4 py-3 text-center font-semibold text-zinc-900">{row.growth}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Detailed Starter / Growth pricing cards for dashboard billing.
 */
export default function BillingPlanPricing({
  displayPlans,
  loadingPlans,
  currentTier,
  entitled,
  checkoutPlanId,
  polling,
  onCheckout,
  isAr,
  t,
}) {
  const locale = isAr ? "ar" : "en";
  const catalog = useMemo(() => getPlanCatalog(), []);
  const apiBySlug = useMemo(
    () => Object.fromEntries(displayPlans.map((p) => [p.slug || p.tier, p])),
    [displayPlans],
  );

  const platformRows = useMemo(
    () => [
      {
        key: "trial",
        label: isAr ? "تجربة مجانية" : "Free trial",
        starter: `${TRIAL_DAYS} ${isAr ? "يوم" : "days"}`,
        growth: `${TRIAL_DAYS} ${isAr ? "يوم" : "days"}`,
      },
      {
        key: "menus",
        label: isAr ? "قوائم نشطة" : "Active menus",
        starter: "1",
        growth: isAr ? "غير محدود" : "Unlimited",
      },
      {
        key: "items",
        label: isAr ? "الأصناف" : "Menu items",
        starter: "150",
        growth: "500",
      },
      {
        key: "templates",
        label: isAr ? "القوالب" : "Templates",
        starter: "Starter",
        growth: isAr ? "الكل" : "All",
      },
      {
        key: "analytics",
        label: isAr ? "لوحة التحليلات" : "Analytics dashboard",
        starter: isAr ? "مفتوح" : "Unlimited",
        growth: isAr ? "مفتوح" : "Unlimited",
      },
      {
        key: "editor",
        label: isAr ? "المحرر المرئي المتقدّم" : "Advanced visual editor",
        starter: "—",
        growth: isAr ? "مشمول" : "Included",
      },
    ],
    [isAr],
  );

  const aiRows = useMemo(() => getAiComparisonRows(locale), [locale]);

  return (
    <section className="space-y-8" aria-labelledby="billing-pricing-heading">
      <div className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-gradient-to-br from-white via-zinc-50 to-brand/5 px-5 py-6 sm:px-8 sm:py-8">
        <div
          className="pointer-events-none absolute -end-8 -top-8 h-40 w-40 rounded-full bg-brand/10 blur-3xl"
          aria-hidden
        />
        <div className="relative">
          <span className="inline-flex items-center rounded-full border border-brand/20 bg-brand/5 px-3 py-1 text-xs font-semibold text-brand">
            {t("billing.pricing.badge")}
          </span>
          <h2 id="billing-pricing-heading" className="mt-3 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {t("billing.pricing.heading")}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            {t("billing.pricing.desc", { days: TRIAL_DAYS })}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
        {loadingPlans ? (
          <>
            <PlanCardSkeleton />
            <PlanCardSkeleton />
          </>
        ) : (
          catalog.map((plan) => {
            const slug = plan.slug;
            const apiPlan = apiBySlug[slug];
            const isGrowth = slug === "growth";
            const active = entitled && currentTier === slug;
            const coreFeatures = isAr ? plan.coreFeatures.ar : plan.coreFeatures.en;
            const aiFeatures = getAiFeatureBullets(slug, locale);
            const price = apiPlan?.price || "—";
            const periodLabel = apiPlan?.interval === "year" ? (isAr ? "/سنوياً" : "/year") : t("billing.perMonth");
            const purchasable = Boolean(apiPlan?.purchasable && apiPlan?.id);

            return (
              <article
                key={slug}
                className={cn(
                  "relative flex flex-col justify-between rounded-3xl p-6 transition duration-300 sm:p-8",
                  isGrowth
                    ? "border-2 border-brand/30 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black text-white shadow-xl shadow-zinc-900/20"
                    : "border border-zinc-200/80 bg-white text-zinc-900 shadow-soft hover:shadow-md",
                  active && !isGrowth && "ring-2 ring-emerald-500/40",
                  active && isGrowth && "ring-2 ring-emerald-400/50",
                )}
              >
                {isGrowth ? (
                  <div
                    className="absolute inset-x-0 top-0 h-[3px] rounded-t-3xl bg-gradient-to-r from-transparent via-brand to-transparent"
                    aria-hidden
                  />
                ) : null}

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className={cn("text-xl font-bold", isGrowth ? "text-white" : "text-zinc-900")}>
                      {isAr ? plan.name.ar : plan.name.en}
                    </h3>
                    {isGrowth ? (
                      <span className="rounded-full bg-brand px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">
                        {t("billing.badge.popular")}
                      </span>
                    ) : active ? (
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
                        {t("billing.currentBtn")}
                      </span>
                    ) : null}
                  </div>

                  <p className={cn("mt-3 text-sm leading-relaxed", isGrowth ? "text-zinc-300" : "text-zinc-600")}>
                    {isAr ? plan.summary.ar : plan.summary.en}
                  </p>

                  <div className="mt-5 flex flex-wrap items-baseline gap-2">
                    <span className="text-4xl font-extrabold tracking-tight">{price}</span>
                    {price !== "—" ? (
                      <span className={cn("text-sm font-semibold", isGrowth ? "text-zinc-400" : "text-zinc-500")}>
                        {periodLabel}
                      </span>
                    ) : null}
                  </div>

                  <p className={cn("mt-2 text-xs font-medium", isGrowth ? "text-brand/90" : "text-brand")}>
                    {isAr ? plan.note.ar : plan.note.en}
                  </p>

                  <ul
                    className={cn(
                      "mt-6 space-y-3 border-t pt-6",
                      isGrowth ? "border-white/10" : "border-zinc-100",
                    )}
                  >
                    {coreFeatures.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm leading-snug">
                        <CheckIcon dark={isGrowth} />
                        <span className={isGrowth ? "text-zinc-200" : "text-zinc-700"}>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div
                    className={cn(
                      "mt-6 rounded-2xl border p-4",
                      isGrowth ? "border-violet-400/20 bg-violet-500/10" : "border-violet-200/80 bg-violet-50/60",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <AiSparkIcon dark={isGrowth} />
                      <h4 className={cn("text-sm font-bold", isGrowth ? "text-violet-100" : "text-violet-900")}>
                        {t("billing.ai.section")}
                      </h4>
                    </div>
                    <p className={cn("mt-2 text-xs leading-relaxed", isGrowth ? "text-zinc-300" : "text-zinc-600")}>
                      {t("billing.ai.note")}
                    </p>
                    <ul className="mt-4 space-y-4">
                      {aiFeatures.map((item) => (
                        <li key={item.key} className="flex items-start gap-3">
                          <AiSparkIcon dark={isGrowth} />
                          <div>
                            <div
                              className={cn(
                                "text-sm font-semibold leading-snug",
                                isGrowth ? "text-white" : "text-zinc-900",
                              )}
                            >
                              {item.title}
                            </div>
                            <p className={cn("mt-1 text-xs leading-relaxed", isGrowth ? "text-zinc-400" : "text-zinc-600")}>
                              {item.desc}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8">
                  {purchasable ? (
                    <Button
                      type="button"
                      className={cn(
                        "w-full min-h-11",
                        isGrowth && "bg-brand hover:bg-brand/90 border-brand text-white",
                      )}
                      loading={checkoutPlanId === apiPlan.id}
                      disabled={(active && entitled) || polling}
                      onClick={() => onCheckout(apiPlan.id)}
                    >
                      {active && entitled ? t("billing.currentBtn") : t("billing.payNow")}
                    </Button>
                  ) : (
                    <p
                      className={cn(
                        "rounded-xl border px-3 py-3 text-center text-xs font-medium",
                        isGrowth
                          ? "border-white/15 bg-white/5 text-zinc-200"
                          : "border-amber-200 bg-amber-50 text-amber-900",
                      )}
                    >
                      {active ? t("billing.currentBtn") : t("billing.activationOnly")}
                    </p>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      <ComparisonTable title={t("billing.compare.title")} desc={t("billing.compare.desc")} rows={platformRows} t={t} />

      <ComparisonTable
        title={t("billing.compare.ai")}
        desc={t("billing.ai.note")}
        rows={aiRows}
        t={t}
        showHint
      />

      <p className="rounded-2xl border border-zinc-200/70 bg-zinc-50 px-4 py-3 text-xs leading-relaxed text-zinc-600 sm:text-sm">
        {t("billing.pricing.footnote")}
      </p>
    </section>
  );
}
