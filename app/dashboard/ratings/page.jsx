"use client";

import { useEffect, useMemo, useState } from "react";
import { useMenuContext } from "../../../store/menuContext";
import { useI18n } from "../../../lib/i18n/useI18n";
import { menuApi } from "../../../features/menu/menu.api";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { Skeleton } from "../../../components/ui/Skeleton";
import { isAuthenticated } from "../../../lib/auth";

function stars(n) {
  return "★".repeat(Math.max(0, Math.min(5, Number(n) || 0)));
}

export default function RatingsPage() {
  const { t } = useI18n();
  const hydrate = useMenuContext((s) => s.hydrate);
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({ total: 0, restaurant_avg: 0, service_avg: 0 });
  const [restaurantFilter, setRestaurantFilter] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");

  const filterOptions = useMemo(
    () => [
      { id: "", label: t("ratings.filter.all") },
      { id: "5", label: t("ratings.filter.five") },
      { id: "4", label: t("ratings.filter.four") },
      { id: "3", label: t("ratings.filter.three") },
      { id: "2", label: t("ratings.filter.two") },
      { id: "1", label: t("ratings.filter.one") },
    ],
    [t],
  );

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  async function loadRatings() {
    if (!isAuthenticated()) return;
    if (!activeMenu?.id) return;
    setLoading(true);
    setError("");
    try {
      const [listRes, summaryRes] = await Promise.all([
        menuApi.getMenuRatings(activeMenu.id, {
          per_page: 50,
          restaurant_rating: restaurantFilter || undefined,
          service_rating: serviceFilter || undefined,
          skipAuth: false,
        }),
        menuApi.getMenuRatingsSummary(activeMenu.id, { skipAuth: false }),
      ]);
      setRows(Array.isArray(listRes?.data) ? listRes.data : []);
      setSummary(summaryRes?.data || { total: 0, restaurant_avg: 0, service_avg: 0 });
    } catch (e) {
      setError(e?.message || t("ratings.err.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (hydrated && activeMenu?.id) loadRatings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, activeMenu?.id, restaurantFilter, serviceFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">{t("ratings.page.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600">{t("ratings.page.subtitle")}</p>
        </div>
        <Button variant="secondary" onClick={loadRatings} disabled={loading || !activeMenu?.id}>
          {t("common.refresh")}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold">{t("analytics.stat.ratingRestaurant")}</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{Number(summary.restaurant_avg || 0).toFixed(1)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold">{t("analytics.stat.ratingService")}</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{Number(summary.service_avg || 0).toFixed(1)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold">{t("analytics.stat.ratingCount")}</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{summary.total || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block text-zinc-600">{t("ratings.restaurant")}</span>
          <select
            value={restaurantFilter}
            onChange={(e) => setRestaurantFilter(e.target.value)}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm"
          >
            {filterOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-zinc-600">{t("ratings.service")}</span>
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm"
          >
            {filterOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-zinc-200/70 bg-white p-4 text-sm text-zinc-600">
          {t("ratings.empty")}
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((row) => (
            <div
              key={row.id}
              className="rounded-xl border border-zinc-200/70 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold text-zinc-900">
                  {t("ratings.restaurant")}: {stars(row.restaurant_rating)} ({row.restaurant_rating}/5)
                </div>
                <div className="text-sm font-semibold text-zinc-900">
                  {t("ratings.service")}: {stars(row.service_rating)} ({row.service_rating}/5)
                </div>
              </div>
              {row.comment ? (
                <div className="mt-2 text-sm text-zinc-600">
                  <span className="font-medium">{t("ratings.comment")}:</span> {row.comment}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

