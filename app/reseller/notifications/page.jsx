"use client";

import { useEffect, useState } from "react";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { Button } from "../../../components/ui/Button";

export default function ResellerNotificationsPage() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await resellerApi.getNotifications();
      setItems(Array.isArray(res?.data?.items) ? res.data.items : []);
      setUnread(Number(res?.data?.unread) || 0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-ink">{t("reseller.notifications.title")}</h1>
        {unread > 0 ? (
          <Button type="button" variant="secondary" onClick={async () => { await resellerApi.markAllNotificationsRead(); await load(); }}>
            {t("reseller.notifications.markAll")}
          </Button>
        ) : null}
      </div>
      {loading ? <p className="text-sm text-graphite">{t("reseller.loading")}</p> : (
        <ul className="divide-y divide-black/5 rounded-xl border border-black/10">
          {items.map((n) => (
            <li key={n.id} className={`px-3 py-3 ${n.read_at ? "opacity-70" : "bg-mist/30"}`}>
              <div className="text-sm font-semibold text-ink">{n.title}</div>
              {n.body ? <p className="mt-1 text-sm text-graphite">{n.body}</p> : null}
              {!n.read_at ? (
                <button type="button" className="mt-2 text-xs font-semibold text-brand underline" onClick={async () => { await resellerApi.markNotificationRead(n.id); await load(); }}>
                  {t("reseller.notifications.markRead")}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
