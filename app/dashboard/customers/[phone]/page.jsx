"use client";

import { useEffect, useState, useMemo, use } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../../store/menuContext";
import { useUserPlanStore } from "../../../../store/userPlanStore";
import { canAccessFeature } from "../../../../lib/permissions";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { Skeleton } from "../../../../components/ui/Skeleton";
import { Button } from "../../../../components/ui/Button";
import { menuApi } from "../../../../features/menu/menu.api";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../../../lib/currencyFormat";
import { normalizeMenuSettings } from "../../../../lib/menuSettings";
import { resolveMerchantCustomerPhone } from "../../../../lib/customers/resolveCustomerPhone";

function InfoCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</div>
      <div className="mt-2 text-xl font-bold tracking-tight text-zinc-900">{value}</div>
    </div>
  );
}

export default function CustomerProfilePage({ params }) {
  const { phone } = use(params);
  const router = useRouter();
  const { t, locale } = useI18n();
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const planUser = useUserPlanStore((s) => s.user);

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const analyticsAllowed = canAccessFeature(planUser, "analytics").allowed;

  const currency = useMemo(
    () =>
      normalizeMenuSettings(
        activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {},
      ).currency,
    [activeMenu?.settings],
  );

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace("/dashboard");
  }, [hydrated, activeMenu, router]);

  useEffect(() => {
    async function load() {
      if (!analyticsAllowed || !activeMenu?.id || !phone) return;
      try {
        const decodedPhone = decodeURIComponent(phone);
        const res = await menuApi.getCustomerProfile(activeMenu.id, decodedPhone);
        setData(res.data ?? null);
      } catch (e) {
        setError(e.message || "Failed to load customer profile");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [activeMenu?.id, analyticsAllowed, phone]);

  if (!analyticsAllowed) {
    return <div className="p-6">Upgrade required to view customer analytics.</div>;
  }

  const profilePhone = resolveMerchantCustomerPhone(data) || decodeURIComponent(phone);

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-4 border-b border-zinc-200 pb-4">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          &larr; Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            {data?.name || "Customer Profile"}
          </h1>
          <p className="mt-1 font-mono text-sm text-zinc-500">
            {profilePhone ? (
              <a href={`tel:${profilePhone}`} dir="ltr" className="hover:text-zinc-900 hover:underline">
                {profilePhone}
              </a>
            ) : (
              "—"
            )}
          </p>
        </div>
      </div>

      {error && <div className="text-red-600 bg-red-50 p-4 rounded-lg">{error}</div>}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28" /><Skeleton className="h-28" />
          <Skeleton className="h-28" /><Skeleton className="h-28" />
        </div>
      ) : data ? (
        <>
          {/* STATS */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoCard label="Total Spend" value={formatMenuCurrency(data.total_spend, currency, locale === "ar" ? "ar" : "en")} />
            <InfoCard label="Total Orders" value={data.total_orders} />
            <InfoCard label="Avg. Order Value" value={formatMenuCurrency(data.average_order_value, currency, locale === "ar" ? "ar" : "en")} />
            <InfoCard label="Favorite Product" value={data.favorite_product || "N/A"} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3 mt-8">
            <Card className="lg:col-span-2 shadow-sm">
              <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                <h2 className="text-lg font-bold tracking-tight text-zinc-900">Order History</h2>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-zinc-600">
                    <thead className="bg-zinc-50/80 text-xs uppercase text-zinc-500 border-b border-zinc-100">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Order ID</th>
                        <th className="px-6 py-4 font-semibold">Date</th>
                        <th className="px-6 py-4 font-semibold text-center">Items</th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                        <th className="px-6 py-4 font-semibold text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {data.orders.length === 0 && (
                        <tr>
                          <td colSpan="5" className="p-6 text-center">No orders found.</td>
                        </tr>
                      )}
                      {data.orders.map((o) => (
                        <tr key={o.id} className="hover:bg-zinc-50">
                          <td className="px-6 py-4 font-medium text-zinc-900">#{o.id}</td>
                          <td className="px-6 py-4 text-xs">
                            {new Date(o.created_at).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-center">{o.items_count}</td>
                          <td className="px-6 py-4 capitalize">
                            <span className="px-2 py-1 rounded-full text-xs font-semibold bg-zinc-100 border border-zinc-200">
                              {o.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right font-bold text-zinc-900">
                            {formatMenuCurrency(o.total, currency, locale === "ar" ? "ar" : "en")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="border-b border-zinc-100 bg-zinc-50/50 pb-4">
                <h2 className="text-lg font-bold tracking-tight text-zinc-900">Customer Details</h2>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between border-b border-zinc-100 pb-2">
                    <span className="text-zinc-500">Name</span>
                    <span className="font-semibold text-zinc-900">{data.name || "N/A"}</span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-100 pb-2">
                    <span className="text-zinc-500">Phone</span>
                    <span className="font-semibold font-mono text-zinc-900">
                      {profilePhone ? (
                        <a href={`tel:${profilePhone}`} dir="ltr" className="hover:underline">
                          {profilePhone}
                        </a>
                      ) : (
                        "N/A"
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-100 pb-2">
                    <span className="text-zinc-500">First Order</span>
                    <span className="font-semibold text-zinc-900 text-right max-w-[150px]">
                      {data.first_order_date ? new Date(data.first_order_date).toLocaleString() : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Last Order</span>
                    <span className="font-semibold text-zinc-900 text-right max-w-[150px]">
                      {data.last_order_date ? new Date(data.last_order_date).toLocaleString() : "N/A"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
