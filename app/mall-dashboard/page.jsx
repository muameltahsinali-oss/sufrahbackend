"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";

function KpiCard({ label, value, icon, trend, trendLabel, accent = "brand" }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-black/8 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-graphite">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-ink">{value}</p>
          {trendLabel && (
            <p className={`mt-1 text-xs font-medium ${trend === "up" ? "text-emerald-600" : trend === "down" ? "text-rose-500" : "text-graphite"}`}>
              {trend === "up" ? "↑" : trend === "down" ? "↓" : ""} {trendLabel}
            </p>
          )}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-xl">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function MallDashboardOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    menuApi.getMallOverview()
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err?.message || "Failed to load overview.");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-black/5" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-black/5" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-800">
        <p className="font-semibold">Unable to load overview</p>
        <p className="mt-1 text-rose-700">{error}</p>
      </div>
    );
  }

  const totalRestaurants = data?.total_restaurants ?? 0;
  const activeRestaurants = data?.active_restaurants ?? 0;
  const pendingInvitations = data?.pending_invitations ?? 0;
  const suspendedRestaurants = data?.suspended_restaurants ?? 0;
  const mallQrVisits = data?.mall_qr_visits ?? 0;

  return (
    <div className="max-w-5xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-ink">Mall Overview</h1>
        <p className="mt-1 text-sm text-graphite">
          Monitor your mall's restaurants, activity, and performance at a glance.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Restaurants"
          value={totalRestaurants}
          icon="🏪"
        />
        <KpiCard
          label="Active"
          value={activeRestaurants}
          icon="✅"
          trend="up"
          trendLabel={`${totalRestaurants > 0 ? Math.round((activeRestaurants / totalRestaurants) * 100) : 0}% active`}
        />
        <KpiCard
          label="Pending Invitations"
          value={pendingInvitations}
          icon="📨"
        />
        <KpiCard
          label="Mall QR Visits"
          value={mallQrVisits.toLocaleString()}
          icon="📱"
        />
      </div>

      {/* Status Breakdown */}
      <section className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-ink">Restaurant Status Breakdown</h2>
        <div className="space-y-3">
          {[
            { label: "Active", count: activeRestaurants, color: "bg-emerald-500", total: totalRestaurants },
            { label: "Pending", count: pendingInvitations, color: "bg-amber-400", total: totalRestaurants },
            { label: "Suspended", count: suspendedRestaurants, color: "bg-rose-500", total: totalRestaurants },
          ].map(({ label, count, color, total }) => {
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{label}</span>
                  <span className="tabular-nums text-graphite">{count} ({pct}%)</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-black/5">
                  <div
                    className={`h-full rounded-full ${color} transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="rounded-2xl border border-black/8 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-ink">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { href: "/mall-dashboard/restaurants", label: "Manage Restaurants", icon: "🍽️", desc: "View and manage all restaurants in your mall" },
            { href: "/mall-dashboard/announcements", label: "Post Announcement", icon: "📢", desc: "Share updates with your restaurant owners" },
            { href: "/mall-dashboard/analytics", label: "View Analytics", icon: "📊", desc: "Track QR visits, views, and engagement" },
          ].map(({ href, label, icon, desc }) => (
            <a
              key={href}
              href={href}
              className="group flex flex-col gap-2 rounded-xl border border-black/8 p-4 transition-all hover:border-brand/30 hover:bg-brand/5"
            >
              <span className="text-2xl">{icon}</span>
              <span className="font-semibold text-ink group-hover:text-brand">{label}</span>
              <span className="text-xs text-graphite">{desc}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
