"use client";

import { useEffect, useState } from "react";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";

function fmt(cents, currency = "USD") {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format((Number(cents) || 0) / 100);
}

export default function ResellerWalletPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await resellerApi.getWallet();
        setData(res?.data ?? null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const s = data?.summary;
  if (loading) return <p className="text-sm text-graphite">{t("reseller.loading")}</p>;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-ink">{t("reseller.wallet.title")}</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [t("reseller.wallet.available"), s?.available_cents],
          [t("reseller.wallet.pending"), s?.pending_cents],
          [t("reseller.wallet.paidTotal"), s?.paid_total_cents],
          [t("reseller.wallet.lifetime"), s?.lifetime_cents],
        ].map(([label, cents]) => (
          <div key={label} className="rounded-xl border border-black/10 bg-mist/30 px-3 py-3">
            <p className="text-xs text-graphite">{label}</p>
            <p className="mt-1 text-lg font-semibold">{fmt(cents, s?.currency)}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-black/10">
        <div className="border-b border-black/5 px-3 py-2 text-sm font-semibold">{t("reseller.wallet.ledger")}</div>
        <ul className="divide-y divide-black/5">
          {(data?.ledger ?? []).map((row) => (
            <li key={row.id} className="flex items-center justify-between px-3 py-2 text-sm">
              <span>{row.description || row.entry_type}</span>
              <span className="font-medium">{fmt(row.amount_cents, s?.currency)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
