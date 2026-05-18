"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";

function formatDateTime(iso, locale) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(locale === "ar" ? "ar-SA" : "en-SA", { dateStyle: "medium", timeStyle: "short" });
}

function describeMetadata(meta) {
  if (!meta || typeof meta !== "object") return "";
  const bits = [];
  if (meta.lead_id) bits.push(`lead #${meta.lead_id}`);
  if (meta.task_id) bits.push(`task #${meta.task_id}`);
  if (meta.owner_user_id) bits.push(`client #${meta.owner_user_id}`);
  if (meta.status) bits.push(`status: ${meta.status}`);
  if (meta.plan_id) bits.push(`plan #${meta.plan_id}`);
  return bits.join(" · ");
}

export default function RepActivityPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await menuApi.getSalesRepActivity();
        const list = res?.data ?? [];
        setItems(Array.isArray(list) ? list : []);
      } catch (e) {
        setError(e?.message || t("rep.error.load"));
      } finally {
        setLoading(false);
      }
    })();
  }, [t]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("rep.activity.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("rep.activity.subtitle")}</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}

      {loading ? (
        <p className="text-sm text-graphite">{t("common.loading")}</p>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-black/10 bg-paper px-4 py-6 text-center text-sm text-graphite">
          {t("rep.activity.empty")}
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((it) => (
            <li key={it.id} className="rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-ink">{t(`rep.audit.action.${it.action}`) || it.action}</span>
                <span className="text-xs text-graphite">{formatDateTime(it.created_at, locale)}</span>
              </div>
              {describeMetadata(it.metadata) ? <p className="mt-1 text-xs text-graphite">{describeMetadata(it.metadata)}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
