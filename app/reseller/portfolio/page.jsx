"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function ResellerPortfolioPage() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [referral, setReferral] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [p, r] = await Promise.all([resellerApi.getPortfolio(), resellerApi.getReferral()]);
        setItems(Array.isArray(p?.data) ? p.data : []);
        setReferral(r?.data ?? null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p className="text-sm text-graphite">{t("reseller.loading")}</p>;

  const shareLink = referral?.link ? `${typeof window !== "undefined" ? window.location.origin : ""}${referral.link}` : "";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("reseller.portfolio.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("reseller.portfolio.subtitle")}</p>
        </div>
        {shareLink ? (
          <div className="rounded-xl border border-black/10 bg-mist/40 px-3 py-2 text-xs">
            <div className="font-semibold text-ink">{t("reseller.portfolio.share")}</div>
            <a href={shareLink} target="_blank" rel="noreferrer" className="break-all text-brand underline">
              {shareLink}
            </a>
          </div>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-xl border border-black/10 p-3">
            <h2 className="font-semibold text-ink">{item.name}</h2>
            <p className="mt-1 text-xs text-graphite">{item.category || "—"} · {item.template || "—"}</p>
            <p className="mt-2 text-xs uppercase tracking-wide text-graphite">{item.status}</p>
            {item.id && !item.preview_path?.startsWith("/draft") ? (
              <Link href={`/reseller/menus/${item.id}/workspace`} className="mt-3 inline-block text-xs font-semibold text-brand underline">
                {t("reseller.menus.edit")}
              </Link>
            ) : item.id ? (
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
