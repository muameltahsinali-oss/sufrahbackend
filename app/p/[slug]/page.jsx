"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function WhiteLabelPortfolioPage() {
  const { t } = useI18n();
  const params = useParams();
  const slug = String(params?.slug || "");
  const [portfolio, setPortfolio] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    (async () => {
      try {
        const res = await resellerApi.getPublicPortfolio(slug);
        setPortfolio(res?.data ?? null);
      } catch (e) {
        setError(e?.message || t("referral.error"));
      }
    })();
  }, [slug, t]);

  if (error) {
    return <div className="mx-auto max-w-lg p-8 text-center text-sm text-red-700">{error}</div>;
  }

  const branding = portfolio?.branding || {};
  const accent = branding.accent_color || "#0f766e";
  const displayName = branding.display_name || portfolio?.reseller_name || t("referral.portfolioTitle");

  return (
    <div className="min-h-dvh bg-paper px-4 py-10 text-ink" style={{ "--portfolio-accent": accent }}>
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="text-center">
          {branding.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={branding.logo_url} alt="" className="mx-auto mb-4 h-16 w-auto object-contain" />
          ) : null}
          <p className="text-xs uppercase tracking-wide text-graphite">{t("referral.partnerLabel")}</p>
          <h1 className="mt-2 text-3xl font-semibold" style={{ color: accent }}>
            {displayName}
          </h1>
          {branding.tagline ? <p className="mt-2 text-sm text-graphite">{branding.tagline}</p> : null}
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(portfolio?.items ?? []).map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm transition hover:shadow-md"
            >
              <h2 className="font-semibold">{item.name}</h2>
              <p className="mt-1 text-sm text-graphite">
                {item.category || "—"} · {item.template || "—"}
              </p>
            </article>
          ))}
        </div>
        {!portfolio?.items?.length ? (
          <p className="text-center text-sm text-graphite">{t("referral.emptyPortfolio")}</p>
        ) : null}
      </div>
    </div>
  );
}
