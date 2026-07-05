"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { resellerApi } from "../../../features/reseller/reseller.api";

export default function ReferralLandingPage() {
  const params = useParams();
  const code = String(params?.code || "");
  const [portfolio, setPortfolio] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!code) return;
    document.cookie = `safrah_ref=${code}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
    (async () => {
      try {
        await resellerApi.trackReferral(code, { cookie_id: code });
        const res = await resellerApi.getPublicPortfolio(code);
        setPortfolio(res?.data ?? null);
      } catch (e) {
        setError(e?.message || "Invalid referral link.");
      }
    })();
  }, [code]);

  if (error) return <div className="mx-auto max-w-lg p-8 text-center text-sm text-red-700">{error}</div>;

  return (
    <div className="min-h-dvh bg-paper px-4 py-10 text-ink">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="text-center">
          <p className="text-xs uppercase tracking-wide text-graphite">Tawlah Partner</p>
          <h1 className="mt-2 text-2xl font-semibold">{portfolio?.reseller_name || "Reseller Portfolio"}</h1>
        </header>
        <div className="grid gap-3 sm:grid-cols-2">
          {(portfolio?.items ?? []).map((item) => (
            <article key={item.id} className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
              <h2 className="font-semibold">{item.name}</h2>
              <p className="mt-1 text-sm text-graphite">{item.category} · {item.template}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
