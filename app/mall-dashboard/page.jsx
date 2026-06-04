"use client";

import { useEffect, useState } from "react";

export default function MallDashboardOverview() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('safrah_api_token_v1') : null;
    fetch("/api/v2/mall-dashboard/overview", {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })
      .then(res => res.json())
      .then(json => setData(json))
      .catch(console.error);
  }, []);

  if (!data) return <div>Loading overview...</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Mall Overview</h1>
      
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Restaurants</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{data.total_restaurants}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Active Restaurants</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{data.active_restaurants}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Pending Invitations</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{data.pending_invitations}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Mall QR Visits</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{data.mall_qr_visits}</p>
        </div>
      </div>
    </div>
  );
}
