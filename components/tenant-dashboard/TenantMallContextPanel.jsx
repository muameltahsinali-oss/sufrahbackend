"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Megaphone, Tag, Sparkles } from "lucide-react";
import { menuApi } from "../../features/menu/menu.api";
import { getPrimaryMall } from "../../lib/mall/tenantMallUtils";
import { useI18n } from "../../lib/i18n/useI18n";
import { Card, CardContent, CardHeader } from "../ui/Card";
import { Skeleton } from "../ui/Skeleton";
import TenantOnboardingChecklist from "./TenantOnboardingChecklist";

export default function TenantMallContextPanel({ menu, itemsCount = 0, staffCount = 0 }) {
  const { t } = useI18n();
  const mall = getPrimaryMall(menu);
  const [loading, setLoading] = useState(true);
  const [mallData, setMallData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!mall?.slug) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const json = await menuApi.getPublicMall(mall.slug);
        if (!cancelled) setMallData(json?.data || null);
      } catch (err) {
        if (!cancelled) setError(err?.message || t("tenant.mall.context.loadError"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mall?.slug, t]);

  if (!mall) return null;

  const announcements = Array.isArray(mallData?.announcements) ? mallData.announcements.slice(0, 3) : [];
  const categories = Array.isArray(mallData?.categories) ? mallData.categories : [];
  const menuCategories = Array.isArray(menu?.categories) ? menu.categories : [];
  const assignedCategoryNames = menuCategories.map((c) => c.name).filter(Boolean);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <TenantOnboardingChecklist menu={menu} itemsCount={itemsCount} staffCount={staffCount} />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Tag className="h-4 w-4 text-brand" />
            {t("tenant.mall.context.categoriesTitle")}
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {loading ? <Skeleton className="h-16 rounded-xl" /> : null}
          {!loading && assignedCategoryNames.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {assignedCategoryNames.map((name) => (
                <span key={name} className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                  {name}
                </span>
              ))}
            </div>
          ) : null}
          {!loading && assignedCategoryNames.length === 0 ? (
            <p className="text-slate-600">{t("tenant.mall.context.categoriesEmpty")}</p>
          ) : null}
          {!loading && categories.length > 0 ? (
            <p className="text-xs text-slate-500">
              {t("tenant.mall.context.mallCategoriesHint", {
                count: categories.length,
                name: mall.name,
              })}
            </p>
          ) : null}
          {mall.slug ? (
            <Link href={`/mall/${mall.slug}`} target="_blank" className="inline-block text-xs font-bold text-brand">
              {t("tenant.mall.context.viewMall")}
            </Link>
          ) : null}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Megaphone className="h-4 w-4 text-brand" />
            {t("tenant.mall.context.announcementsTitle")}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <>
              <Skeleton className="h-14 rounded-xl" />
              <Skeleton className="h-14 rounded-xl" />
            </>
          ) : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {!loading && !error && announcements.length === 0 ? (
            <p className="text-sm text-slate-600">{t("tenant.mall.context.announcementsEmpty")}</p>
          ) : null}
          {!loading
            ? announcements.map((item) => (
                <div key={item.id || item.title} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-sm font-semibold text-slate-900">{item.title || item.message}</p>
                  {item.body || item.description ? (
                    <p className="mt-1 text-xs text-slate-600">{item.body || item.description}</p>
                  ) : null}
                </div>
              ))
            : null}
          {!loading && Array.isArray(mallData?.promotions) && mallData.promotions.length > 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <div className="flex items-center gap-2 font-semibold">
                <Sparkles className="h-4 w-4" />
                {t("tenant.mall.context.promotionsActive", { count: mallData.promotions.length })}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
