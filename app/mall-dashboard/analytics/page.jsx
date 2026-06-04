"use client";

import { useEffect, useState } from "react";

export default function MallAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('safrah_api_token_v1') : null;
    fetch("/api/v2/mall-dashboard/analytics", {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })
      .then(res => res.json())
      .then(json => {
          setData(json);
          setLoading(false);
      })
      .catch(err => {
          console.error(err);
          setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 text-gray-500">Loading analytics...</div>;
  if (!data) return <div className="p-8 text-red-500">Failed to load analytics</div>;

  const { metrics, popular_categories, traffic_trends } = data;

  return (
    <div className="max-w-6xl space-y-8" dir="ltr">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Mall Traffic Analytics</h1>
      </div>
      
      {/* Top Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total QR Scans</p>
          <p className="mt-2 text-4xl font-bold text-blue-600">{metrics?.qr_visits || 0}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Restaurant Views</p>
          <p className="mt-2 text-4xl font-bold text-indigo-600">{metrics?.restaurant_views || 0}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Search Queries</p>
          <p className="mt-2 text-4xl font-bold text-teal-600">{metrics?.search_activity || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Traffic Trends Chart (CSS Mock) */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Traffic Trends (This Week)</h2>
          <div className="flex items-end justify-between h-48 space-x-2">
            {traffic_trends && traffic_trends.map((trend, idx) => {
              const max = Math.max(...traffic_trends.map(t => t.visits));
              const heightPct = (trend.visits / max) * 100;
              return (
                <div key={idx} className="flex flex-col items-center flex-1 group">
                  <div className="w-full bg-blue-100 rounded-t-md relative group-hover:bg-blue-200 transition" style={{ height: `${heightPct}%` }}>
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition">
                          {trend.visits}
                      </div>
                  </div>
                  <span className="text-xs text-gray-500 mt-2 font-medium">{trend.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Popular Categories */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Popular Categories</h2>
          <div className="space-y-4">
            {popular_categories && popular_categories.map((cat, idx) => {
              const max = Math.max(...popular_categories.map(c => c.views));
              const widthPct = (cat.views / max) * 100;
              return (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{cat.name}</span>
                    <span className="text-gray-500">{cat.views} views</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${widthPct}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
