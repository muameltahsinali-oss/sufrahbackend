import { buildApiUrl } from "../../../api/config";
import { analyticsCacheKey, getAnalyticsCache, setAnalyticsCache } from "../analyticsCache";

export async function fetchMenuAnalytics(token, menuId, days = 30, ownerId = null) {
  const key = analyticsCacheKey(ownerId, menuId, days);
  const cached = getAnalyticsCache(key);
  if (cached) return { analytics: cached, cacheHit: true };

  const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };
  const res = await fetch(buildApiUrl(`/menus/${menuId}/analytics?days=${days}`), {
    headers,
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) return { analytics: null, cacheHit: false, error: "Could not load menu analytics." };

  const analytics = json?.data ?? json;
  setAnalyticsCache(key, analytics);
  return { analytics, cacheHit: false };
}

export function analyticsNavActions(context, locale) {
  const isAr = locale === "ar";
  const base = context.audience === "tenant" ? "/tenant-dashboard" : "/dashboard";
  return [
    {
      type: "navigate",
      href: `${base}/analytics`,
      label: isAr ? "فتح لوحة التحليلات" : "Open Analytics Dashboard",
    },
    {
      type: "navigate",
      href: `${base}/analytics?run=1`,
      label: isAr ? "تشغيل تحليل كامل" : "Run Full Analysis",
    },
  ];
}
