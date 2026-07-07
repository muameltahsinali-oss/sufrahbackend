"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";

export default function ResellerPortfolioPage() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [referral, setReferral] = useState(null);
  const [branding, setBranding] = useState({ display_name: "", tagline: "", logo_url: "", accent_color: "" });
  const [portfolioPath, setPortfolioPath] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [p, r, b] = await Promise.all([
          resellerApi.getPortfolio(),
          resellerApi.getReferral(),
          resellerApi.getPortfolioBranding().catch(() => null),
        ]);
        setItems(Array.isArray(p?.data) ? p.data : []);
        setReferral(r?.data ?? null);
        const brand = b?.data?.portfolio_branding || {};
        setBranding({
          display_name: brand.display_name || "",
          tagline: brand.tagline || "",
          logo_url: brand.logo_url || "",
          accent_color: brand.accent_color || "",
        });
        setPortfolioPath(b?.data?.portfolio_path || "");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function saveBranding(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await resellerApi.updatePortfolioBranding(branding);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-graphite">{t("reseller.loading")}</p>;

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const shareLink = referral?.link ? `${origin}${referral.link}` : "";
  const whiteLabelLink = portfolioPath ? `${origin}${portfolioPath}` : "";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("reseller.portfolio.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("reseller.portfolio.subtitle")}</p>
        </div>
        <div className="space-y-2 text-xs">
          {shareLink ? (
            <div className="rounded-xl border border-black/10 bg-mist/40 px-3 py-2">
              <div className="font-semibold text-ink">{t("reseller.portfolio.share")}</div>
              <a href={shareLink} target="_blank" rel="noreferrer" className="break-all text-brand underline">{shareLink}</a>
            </div>
          ) : null}
          {whiteLabelLink ? (
            <div className="rounded-xl border border-black/10 bg-mist/40 px-3 py-2">
              <div className="font-semibold text-ink">{t("reseller.portfolio.whiteLabel")}</div>
              <a href={whiteLabelLink} target="_blank" rel="noreferrer" className="break-all text-brand underline">{whiteLabelLink}</a>
            </div>
          ) : null}
        </div>
      </div>

      <form onSubmit={saveBranding} className="rounded-xl border border-black/10 bg-mist/20 p-4 space-y-3">
        <h2 className="text-sm font-semibold text-ink">{t("reseller.portfolio.brandingTitle")}</h2>
        <FloatingInput id="brand-name" label={t("reseller.portfolio.displayName")} value={branding.display_name} onChange={(e) => setBranding((p) => ({ ...p, display_name: e.target.value }))} />
        <FloatingInput id="brand-tagline" label={t("reseller.portfolio.tagline")} value={branding.tagline} onChange={(e) => setBranding((p) => ({ ...p, tagline: e.target.value }))} />
        <FloatingInput id="brand-logo" label={t("reseller.portfolio.logoUrl")} value={branding.logo_url} onChange={(e) => setBranding((p) => ({ ...p, logo_url: e.target.value }))} />
        <FloatingInput id="brand-accent" label={t("reseller.portfolio.accentColor")} value={branding.accent_color} onChange={(e) => setBranding((p) => ({ ...p, accent_color: e.target.value }))} />
        <Button type="submit" loading={saving}>{t("reseller.portfolio.saveBranding")}</Button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-xl border border-black/10 p-3">
            <h2 className="font-semibold text-ink">{item.name}</h2>
            <p className="mt-1 text-xs text-graphite">{item.category || "—"} · {item.template || "—"}</p>
            <p className="mt-2 text-xs uppercase tracking-wide text-graphite">{item.status}</p>
            {item.id ? (
              <Link href={`/reseller/menus/${item.id}/workspace`} className="mt-3 inline-block text-xs font-semibold text-brand underline">
                {t("reseller.menus.edit")}
              </Link>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
