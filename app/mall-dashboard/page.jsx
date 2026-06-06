"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";

export default function MallDashboardOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    menuApi.getMallOverview()
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 text-gray-500">Loading overview...</div>;
  if (!data) return <div className="p-8 text-red-500">Failed to load overview. Please verify your subscription.</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Mall Overview</h1>
      
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Restaurants</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{data.total_restaurants ?? 0}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Active Restaurants</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{data.active_restaurants ?? 0}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Pending Invitations</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{data.pending_invitations ?? 0}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Mall QR Visits</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{data.mall_qr_visits ?? 0}</p>
        </div>
      </div>
    </div>
  );
}
