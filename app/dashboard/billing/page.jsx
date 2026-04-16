"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { cn } from "../../../components/ui/cn";
import { useUserPlanStore } from "../../../store/userPlanStore";
import { planLabel, PLAN_LIMITS, effectivePlan } from "../../../lib/permissions";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function BillingPage() {
  const router = useRouter();
  const { t } = useI18n();
  const hydrated = useUserPlanStore((s) => s.hydrated);
  const hydrate = useUserPlanStore((s) => s.hydrate);
  const user = useUserPlanStore((s) => s.user);
  const setPlan = useUserPlanStore((s) => s.setPlan);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const current = String(user?.plan || "free").toLowerCase();

  const PLANS_UI = useMemo(
    () => [
      {
        id: "free",
        name: "Free",
        price: "$0",
        period: t("billing.forever"),
        highlight: false,
        badge: null,
        bullets: [t("billing.plan.free.b0"), t("billing.plan.free.b1"), t("billing.plan.free.b2"), t("billing.plan.free.b3")],
      },
      {
        id: "pro",
        name: "Pro",
        price: "$19",
        period: t("billing.perMonth"),
        highlight: true,
        badge: t("billing.badge.popular"),
        bullets: [t("billing.plan.pro.b0"), t("billing.plan.pro.b1"), t("billing.plan.pro.b2"), t("billing.plan.pro.b3")],
      },
      {
        id: "premium",
        name: "Premium",
        price: "$49",
        period: t("billing.perMonth"),
        highlight: false,
        badge: null,
        bullets: [
          t("billing.plan.premium.b0"),
          t("billing.plan.premium.b1"),
          t("billing.plan.premium.b2"),
          t("billing.plan.premium.b3"),
        ],
      },
    ],
    [t],
  );

  const eff = effectivePlan(user);
  const limits = PLAN_LIMITS[eff];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{t("billing.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("billing.subtitle")}</p>
        </div>
      </div>

      <Card className="border-emerald-200/70 bg-emerald-50/50 dark:border-emerald-500/20 dark:bg-emerald-500/5">
        <CardContent className="pt-6">
          <div className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">{t("billing.current")}</div>
          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
              {hydrated ? planLabel(current) : "—"}
            </span>
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              · {String(user?.subscription_status || "active")}
            </span>
          </div>
          <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
            {t("billing.limits", {
              menus: limits.maxMenus,
              items: limits.maxItems.toLocaleString(),
              templates: limits.templates.join(", "),
            })}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {PLANS_UI.map((p) => {
          const active = current === p.id;
          return (
            <Card
              key={p.id}
              className={cn(
                "relative overflow-hidden transition-shadow",
                p.highlight ? "border-zinc-900 shadow-card dark:border-white" : "",
                active ? "ring-2 ring-emerald-500/50" : "",
              )}
            >
              {p.badge ? (
                <div className="absolute end-4 top-4 rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white dark:bg-white dark:text-zinc-950">
                  {p.badge}
                </div>
              ) : null}
              <CardHeader>
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{p.name}</div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{p.price}</span>
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">{p.period}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                  {p.bullets.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span className="text-emerald-600 dark:text-emerald-400" aria-hidden>
                        ✓
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  className="min-h-11 w-full"
                  variant={active ? "secondary" : "default"}
                  disabled={active}
                  onClick={() => {
                    setPlan(p.id);
                    router.refresh();
                  }}
                >
                  {active ? t("billing.currentBtn") : t("billing.choose", { name: p.name })}
                </Button>
                <p className="text-center text-[11px] text-zinc-500 dark:text-zinc-400">{t("billing.demo")}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("billing.paymentTitle")}</div>
          <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("billing.paymentDesc")}</div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center text-sm text-zinc-600 dark:border-white/15 dark:bg-white/5 dark:text-zinc-400">
            {t("billing.paymentEmpty")}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
