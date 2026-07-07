"use client";

import { useEffect, useState } from "react";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";

const MIN_PAYOUT_CENTS = 5000;

function fmt(cents, currency = "USD") {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format((Number(cents) || 0) / 100);
}

export default function ResellerWalletPage() {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState("");
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [walletRes, payoutRes] = await Promise.all([
        resellerApi.getWallet(),
        resellerApi.listPayoutRequests().catch(() => ({ data: [] })),
      ]);
      setData(walletRes?.data ?? null);
      setPayouts(Array.isArray(payoutRes?.data) ? payoutRes.data : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onRequestPayout(e) {
    e.preventDefault();
    setError("");
    const cents = Math.round(parseFloat(amount) * 100);
    if (!Number.isFinite(cents) || cents < MIN_PAYOUT_CENTS) {
      setError(t("reseller.wallet.payoutMin", { min: fmt(MIN_PAYOUT_CENTS) }));
      return;
    }
    setRequesting(true);
    try {
      await resellerApi.requestPayout({ amount_cents: cents });
      setAmount("");
      await load();
    } catch (err) {
      setError(err?.message || t("reseller.wallet.payoutError"));
    } finally {
      setRequesting(false);
    }
  }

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

      <form onSubmit={onRequestPayout} className="rounded-xl border border-black/10 bg-mist/20 p-4">
        <h2 className="text-sm font-semibold text-ink">{t("reseller.wallet.requestPayout")}</h2>
        <p className="mt-1 text-xs text-graphite">{t("reseller.wallet.payoutHint", { min: fmt(MIN_PAYOUT_CENTS) })}</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div className="min-w-[160px] flex-1">
            <FloatingInput
              id="payout-amount"
              label={t("reseller.wallet.payoutAmount")}
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <Button type="submit" loading={requesting}>{t("reseller.wallet.submitPayout")}</Button>
        </div>
        {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
      </form>

      {payouts.length > 0 ? (
        <div className="rounded-xl border border-black/10">
          <div className="border-b border-black/5 px-3 py-2 text-sm font-semibold">{t("reseller.wallet.payoutHistory")}</div>
          <ul className="divide-y divide-black/5">
            {payouts.map((row) => (
              <li key={row.id} className="flex items-center justify-between px-3 py-2 text-sm">
                <span>{row.status}</span>
                <span className="font-medium">{fmt(row.amount_cents, s?.currency)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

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
