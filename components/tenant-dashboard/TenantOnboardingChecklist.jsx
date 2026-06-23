"use client";

import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { getPrimaryMall } from "../../lib/mall/tenantMallUtils";
import { useI18n } from "../../lib/i18n/useI18n";
import { Card, CardContent, CardHeader } from "../ui/Card";

function ChecklistItem({ done, label, href }) {
  const Icon = done ? CheckCircle2 : Circle;
  const content = (
    <div className="flex items-center gap-2.5 text-sm">
      <Icon className={`h-4 w-4 shrink-0 ${done ? "text-emerald-600" : "text-slate-400"}`} />
      <span className={done ? "text-slate-600 line-through" : "font-medium text-slate-900"}>{label}</span>
    </div>
  );
  if (!href || done) return content;
  return (
    <Link href={href} className="block rounded-lg transition hover:bg-slate-50 px-1 py-0.5">
      {content}
    </Link>
  );
}

export default function TenantOnboardingChecklist({ menu, itemsCount = 0, staffCount = 0 }) {
  const { t } = useI18n();
  const mall = getPrimaryMall(menu);
  const logo = menu?.settings?.logo;
  const hasLogo = Boolean(logo);
  const hasItems = itemsCount >= 5;
  const hasStaff = staffCount > 0;

  const steps = [
    {
      done: hasLogo,
      label: t("tenant.onboarding.logo"),
      href: "/tenant-dashboard/menu/settings",
    },
    {
      done: hasItems,
      label: t("tenant.onboarding.items"),
      href: "/tenant-dashboard/menu?tab=content",
    },
    {
      done: hasStaff,
      label: t("tenant.onboarding.staff"),
      href: "/tenant-dashboard/settings/staff",
    },
    {
      done: Boolean(mall?.slug),
      label: t("tenant.onboarding.preview"),
      href: mall?.slug && menu?.slug ? `/${menu.slug}?mall=${mall.slug}` : "/tenant-dashboard/menu/qr",
    },
  ];

  const completed = steps.filter((s) => s.done).length;
  if (completed === steps.length) return null;

  return (
    <Card>
      <CardHeader>
        <div className="text-sm font-semibold text-slate-900">{t("tenant.onboarding.title")}</div>
        <p className="mt-1 text-xs text-slate-500">
          {t("tenant.onboarding.progress", { done: completed, total: steps.length })}
        </p>
      </CardHeader>
      <CardContent className="space-y-2">
        {steps.map((step) => (
          <ChecklistItem key={step.label} {...step} />
        ))}
      </CardContent>
    </Card>
  );
}
