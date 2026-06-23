"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "../ui/Button";
import { useI18n } from "../../lib/i18n/useI18n";

export default function TenantLockedFeatureCard({
  title,
  description,
  backHref = "/tenant-dashboard",
  backLabel,
}) {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
        <Lock className="h-5 w-5" />
      </div>
      <h1 className="text-lg font-bold text-slate-900">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
      <Button asChild className="mt-6">
        <Link href={backHref}>{backLabel || t("tenant.locked.back")}</Link>
      </Button>
    </div>
  );
}
