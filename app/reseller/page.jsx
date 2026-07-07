"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { resellerApi } from "../../features/reseller/reseller.api";
import { useI18n } from "../../lib/i18n/useI18n";

function formatUsd(cents) {
  return `$${(Number(cents || 0) / 100).toFixed(2)}`;
}

function tierLabel(tier, t) {
  const key = `reseller.tier.${tier || "bronze"}`;
  return t(key);
}

export default function ResellerDashboardPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [dash, analytics] = await Promise.all([
          resellerApi.getDashboard(),
          resellerApi.getAnalytics().catch(() => null),
        ]);
        setData({ ...(dash?.data ?? {}), analytics: analytics?.data ?? null });
      } catch (e) {
        setError(e?.message || t("reseller.error.load"));
      } finally {
        setLoading(false);
      }
    })();
  }, [t]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold text-ink">{t("reseller.dashboard.title")}</h1>
            {!loading && data?.tier ? (
              <span className="rounded-full border border-black/10 bg-mist px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-ink">
                {tierLabel(data.tier, t)}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-graphite">{t("reseller.dashboard.subtitle")}</p>
          {!loading && data?.commission_rates ? (
            <p className="mt-1 text-xs text-graphite">
              {t("reseller.tier.rates", {
                first: formatUsd(data.commission_rates.first_sale_cents),
                renewal: data.commission_rates.renewal_percent,
              })}
            </p>
          ) : null}
        </div>
        <Link href="/reseller/menus?new=1" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-ink/90">
          {t("reseller.menus.create")}
        </Link>
      </div>

      {error ? <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div> : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/reseller/menus" className="rounded-xl border border-black/10 bg-white px-3 py-3 transition hover:bg-mist/50">
          <p className="text-xs text-graphite">{t("reseller.kpi.drafts")}</p>
          <p className="mt-1 text-lg font-semibold text-ink">{loading ? "…" : data?.draft_menus ?? 0}</p>
          <p className="mt-0.5 text-[10px] text-graphite">{t("reseller.kpi.draftsHint", { max: data?.max_draft_menus ?? 10 })}</p>
        </Link>
        <Link href="/reseller/menus" className="rounded-xl border border-black/10 bg-white px-3 py-3 transition hover:bg-mist/50">
          <p className="text-xs text-graphite">{t("reseller.kpi.transferred")}</p>
          <p className="mt-1 text-lg font-semibold text-ink">{loading ? "…" : data?.transferred_menus ?? 0}</p>
        </Link>
        <Link href="/reseller/clients" className="rounded-xl border border-black/10 bg-white px-3 py-3 transition hover:bg-mist/50">
          <p className="text-xs text-graphite">{t("reseller.kpi.clients")}</p>
          <p className="mt-1 text-lg font-semibold text-ink">{loading ? "…" : data?.clients ?? 0}</p>
        </Link>
        <Link href="/reseller/wallet" className="rounded-xl border border-black/10 bg-white px-3 py-3 transition hover:bg-mist/50">
          <p className="text-xs text-graphite">{t("reseller.wallet.available")}</p>
          <p className="mt-1 text-lg font-semibold text-ink">{loading ? "…" : formatUsd(data?.analytics?.wallet?.available_cents ?? data?.commissions_pending_cents)}</p>
        </Link>
      </div>
      {!loading && data?.analytics ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-black/10 px-3 py-3 text-sm">
            <p className="text-xs text-graphite">{t("reseller.analytics.active")}</p>
            <p className="text-lg font-semibold">{data.analytics.restaurants_active ?? 0}</p>
          </div>
          <div className="rounded-xl border border-black/10 px-3 py-3 text-sm">
            <p className="text-xs text-graphite">{t("reseller.analytics.renewals")}</p>
            <p className="text-lg font-semibold">{data.analytics.renewals_count ?? 0}</p>
          </div>
          <div className="rounded-xl border border-black/10 px-3 py-3 text-sm">
            <p className="text-xs text-graphite">{t("reseller.analytics.conversion")}</p>
            <p className="text-lg font-semibold">{data.analytics.conversion_rate ?? 0}%</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
