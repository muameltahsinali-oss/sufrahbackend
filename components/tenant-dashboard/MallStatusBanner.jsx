"use client";

import Link from "next/link";
import { AlertTriangle, Clock, CheckCircle2 } from "lucide-react";
import { getMallPivotStatus, getPrimaryMall } from "../../lib/mall/tenantMallUtils";
import { useI18n } from "../../lib/i18n/useI18n";

export default function MallStatusBanner({ menu, className = "" }) {
  const { t } = useI18n();
  const mall = getPrimaryMall(menu);
  if (!mall) return null;

  const status = getMallPivotStatus(menu);
  const previewHref = mall.slug && menu?.slug
    ? `/${menu.slug}?mall=${mall.slug}`
    : null;

  if (status === "active") {
    return (
      <div className={`rounded-2xl border border-brand/20 bg-brand/5 px-4 py-3 text-sm ${className}`.trim()}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <div>
              <p className="font-semibold text-slate-900">
                {t("tenant.mall.status.activeTitle", { name: mall.name })}
              </p>
              <p className="mt-0.5 text-slate-600">{t("tenant.mall.status.activeDesc")}</p>
            </div>
          </div>
          {previewHref ? (
            <Link
              href={previewHref}
              target="_blank"
              className="shrink-0 rounded-xl bg-white px-3 py-2 text-xs font-bold text-brand ring-1 ring-brand/20 transition hover:bg-brand/5"
            >
              {t("tenant.mall.status.preview")}
            </Link>
          ) : null}
        </div>
      </div>
    );
  }

  if (status === "suspended") {
    return (
      <div className={`rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 ${className}`.trim()}>
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">{t("tenant.mall.status.suspendedTitle")}</p>
            <p className="mt-0.5">{t("tenant.mall.status.suspendedDesc", { name: mall.name })}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 ${className}`.trim()}>
      <div className="flex items-start gap-2.5">
        <Clock className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="font-semibold">{t("tenant.mall.status.pendingTitle")}</p>
          <p className="mt-0.5">{t("tenant.mall.status.pendingDesc", { name: mall.name })}</p>
        </div>
      </div>
    </div>
  );
}
