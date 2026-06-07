"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../store/menuContext";
import { menuApi } from "../../features/menu/menu.api";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { useI18n } from "../../lib/i18n/useI18n";

function StatCard({ label, value, hint }) {
  return (
    <Card className="flex flex-col justify-center border-black/5 p-4 shadow-sm">
      <div className="text-sm font-medium text-zinc-500">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <div className="text-2xl font-bold tracking-tight text-zinc-900">{value}</div>
        {hint ? <div className="text-xs text-zinc-400">{hint}</div> : null}
      </div>
    </Card>
  );
}

export default function TenantDashboardOverviewPage() {
  const router = useRouter();
  const { t } = useI18n();
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    if (!hydrated || !activeMenu?.id) return;
    
    let isMounted = true;
    const fetchOverview = async () => {
      setLoading(true);
      setError(null);
      try {
        const [statsRes, itemsRes] = await Promise.all([
          menuApi.getAnalytics(activeMenu.id),
          menuApi.getItems(activeMenu.id)
        ]);
        if (isMounted) {
          setAnalytics(statsRes?.data || null);
          setMenuItems(Array.isArray(itemsRes?.data) ? itemsRes.data : []);
          setLastUpdated(new Date());
        }
      } catch (err) {
        if (isMounted) setError(err.message || "فشل تحميل البيانات");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    fetchOverview();
    return () => { isMounted = false; };
  }, [hydrated, activeMenu?.id]);

  if (!activeMenu?.id) return null;

  const isMallRestaurant = Boolean(activeMenu?.malls_count > 0 || (Array.isArray(activeMenu?.malls) && activeMenu.malls.length > 0));
  const activeMall = isMallRestaurant && Array.isArray(activeMenu?.malls) ? activeMenu.malls[0] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">نظرة عامة (لوحة تحكم المول)</h1>
          <p className="mt-1 text-sm text-zinc-600">
            {activeMenu?.name} {lastUpdated ? `- آخر تحديث ${lastUpdated.toLocaleTimeString()}` : ""}
          </p>
        </div>
      </div>

      {activeMall && (
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900">إرشادات الشراكة مع المول</div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4 border border-zinc-100 text-sm space-y-3" dir="rtl">
              <div className="flex items-start gap-2.5">
                <span className="text-emerald-600">✓</span>
                <div>
                  <p className="font-semibold text-zinc-900">الهوية البصرية الموحدة</p>
                  <p className="text-xs text-zinc-500 mt-0.5">شكل القالب وألوان الأزرار يتم التحكم بها من قبل مدير المول لتوحيد هوية صالة الطعام.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-emerald-600">✓</span>
                <div>
                  <p className="font-semibold text-zinc-900">الطلبات المباشرة مغلقة</p>
                  <p className="text-xs text-zinc-500 mt-0.5">المنيو حالياً يعمل للعرض فقط، ولا يمكن استقبال طلبات أو دفع عبر المنصة ليتماشى مع تجربة صالة الطعام.</p>
                </div>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button variant="secondary" onClick={() => router.push("/tenant-dashboard/menu/qr")}>
                🖨️ طباعة ملصق الـ QR
              </Button>
              <Button variant="outline" onClick={() => router.push("/tenant-dashboard/menu/catalog")}>
                🍔 إدارة الأصناف
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <>
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </>
        ) : (
          <>
            <StatCard label="زيارات المنيو (عبر المول)" value={String(analytics?.funnel?.menu_views ?? 0)} />
            <StatCard label="قراءات الرمز (QR Scans)" value={String(analytics?.funnel?.qr_scans ?? 0)} />
            <StatCard label="إجمالي الأصناف" value={String(menuItems?.length || 0)} />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-1">
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900">الوجبات الأكثر مشاهدة</div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            ) : !analytics?.products?.most_viewed || !Array.isArray(analytics.products.most_viewed) || analytics.products.most_viewed.length === 0 ? (
              <div className="text-sm text-zinc-500 py-6 text-center">لا توجد بيانات مشاهدات متوفرة للوجبات حتى الآن.</div>
            ) : (
              <div className="space-y-2">
                {analytics.products.most_viewed.slice(0, 5).map((item) => (
                  <div key={item.item_id} className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/70 px-3 py-2 text-sm">
                    <div className="truncate font-medium text-zinc-900">{item.name}</div>
                    <div className="shrink-0 flex items-center gap-2">
                      <span className="text-xs text-zinc-400">مشاهدة</span>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 border border-indigo-100">{item.views}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
