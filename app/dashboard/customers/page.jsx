"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../store/menuContext";
import { useUserPlanStore } from "../../../store/userPlanStore";
import { canAccessFeature } from "../../../lib/permissions";
import { Card, CardContent } from "../../../components/ui/Card";
import { Skeleton } from "../../../components/ui/Skeleton";
import { Button } from "../../../components/ui/Button";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { cn } from "../../../components/ui/cn";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { resolveMerchantCustomerPhone } from "../../../lib/customers/resolveCustomerPhone";

function SegmentBadge({ segment }) {
  const styles = {
    VIP: "bg-amber-100 text-amber-800 border-amber-200",
    Returning: "bg-emerald-100 text-emerald-800 border-emerald-200",
    New: "bg-blue-100 text-blue-800 border-blue-200",
    "At-Risk": "bg-red-100 text-red-800 border-red-200",
  };
  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold border", styles[segment] || "bg-zinc-100 text-zinc-800 border-zinc-200")}>
      {segment}
    </span>
  );
}

export default function CustomersPage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const planUser = useUserPlanStore((s) => s.user);
  
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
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
      if (!analyticsAllowed || !activeMenu?.id) return;
      try {
        const res = await menuApi.getCustomers(activeMenu.id);
        setData(res.data ?? []);
      } catch (e) {
        setError(e.message || "Failed to load customers");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [activeMenu?.id, analyticsAllowed]);

  if (!analyticsAllowed) {
    return <div className="p-6">Upgrade required to view customer analytics.</div>;
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-end justify-between border-b border-zinc-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Customer Segments</h1>
          <p className="mt-1 text-sm text-zinc-500">Analyze and target your customer base</p>
        </div>
      </div>

      {error && <div className="text-red-600 bg-red-50 p-4 rounded-lg">{error}</div>}

      {loading ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <Card className="shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-zinc-600">
                <thead className="bg-zinc-50/80 text-xs uppercase text-zinc-500 border-b border-zinc-100">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Customer</th>
                    <th className="px-6 py-4 font-semibold">Segment</th>
                    <th className="px-6 py-4 font-semibold text-center">Score</th>
                    <th className="px-6 py-4 font-semibold text-right">Orders</th>
                    <th className="px-6 py-4 font-semibold text-right">Total Spend</th>
                    <th className="px-6 py-4 font-semibold">Last Order</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {data.length === 0 && (
                    <tr>
                      <td colSpan="7" className="p-6 text-center">No customers found.</td>
                    </tr>
                  )}
                  {data.map((c) => {
                    const customerPhone = resolveMerchantCustomerPhone(c);
                    return (
                    <tr key={c.id || customerPhone} className="hover:bg-zinc-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-zinc-900">{c.name || "Guest"}</div>
                        {customerPhone ? (
                          <a
                            href={`tel:${customerPhone}`}
                            dir="ltr"
                            className="mt-0.5 inline-block font-mono text-xs text-zinc-600 hover:text-zinc-900 hover:underline"
                          >
                            {customerPhone}
                          </a>
                        ) : (
                          <div className="mt-0.5 text-xs text-zinc-400">—</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <SegmentBadge segment={c.segment} />
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 font-bold">
                          {c.score}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-medium">{c.total_orders}</td>
                      <td className="px-6 py-4 text-right font-medium">
                        {formatMenuCurrency(c.total_spend, currency, locale === "ar" ? "ar" : "en")}
                      </td>
                      <td className="px-6 py-4 text-xs text-zinc-500">
                        {new Date(c.last_order_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!customerPhone}
                          onClick={() =>
                            router.push(`/dashboard/customers/${encodeURIComponent(customerPhone || c.id)}`)
                          }
                        >
                          View Profile
                        </Button>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
