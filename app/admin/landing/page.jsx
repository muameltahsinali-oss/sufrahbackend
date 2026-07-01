"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../../features/admin/admin.api";
import { ApiError } from "../../../lib/api/errors";
import { LANDING_SECTIONS_META, normalizeLandingSectionVisibility } from "../../../lib/landing/landingSections";
import { useI18n } from "../../../lib/i18n/useI18n";
import { StatusBadge } from "../../../components/admin/StatusBadge";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { Switch } from "../../../components/ui/Switch";
import { cn } from "../../../components/ui/cn";

function formatApiError(err, fallback) {
  if (err instanceof ApiError && err.message) return err.message;
  return fallback;
}

export default function AdminLandingSectionsPage() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [visibility, setVisibility] = useState(() => normalizeLandingSectionVisibility(null));

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getLandingSections();
      setVisibility(normalizeLandingSectionVisibility(res?.data?.visibility));
    } catch (e) {
      setError(formatApiError(e, t("admin.api.missing")));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!success) return undefined;
    const timer = window.setTimeout(() => setSuccess(""), 3000);
    return () => window.clearTimeout(timer);
  }, [success]);

  async function toggleSection(key) {
    if (savingKey) return;
    const next = { ...visibility, [key]: !visibility[key] };
    setSavingKey(key);
    setError("");
    setSuccess("");
    try {
      const res = await adminApi.patchLandingSections({ visibility: { [key]: next[key] } });
      setVisibility(normalizeLandingSectionVisibility(res?.data?.visibility));
      setSuccess(t("admin.landing.saved"));
    } catch (e) {
      setError(formatApiError(e, t("admin.api.missing")));
    } finally {
      setSavingKey("");
    }
  }

  const visibleCount = LANDING_SECTIONS_META.filter((s) => visibility[s.key]).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{t("admin.landing.title")}</h1>
          <p className="mt-1 max-w-2xl text-sm text-graphite">{t("admin.landing.subtitle")}</p>
          <p className="mt-2 text-xs text-ash">
            {visibleCount} / {LANDING_SECTIONS_META.length}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={() => load()} loading={loading}>
            {t("admin.common.refresh")}
          </Button>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-xl border border-black/10 bg-white px-4 py-2 text-sm font-medium text-ink transition hover:bg-mist/40"
          >
            {t("admin.landing.viewHome")}
          </Link>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
      ) : null}
      {success ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{success}</div>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-ink">{t("admin.landing.title")}</h2>
        </CardHeader>
        <CardContent className="divide-y divide-black/5 p-0">
          {loading ? (
            <div className="space-y-3 p-4">
              {LANDING_SECTIONS_META.map((section) => (
                <div key={section.key} className="h-14 animate-pulse rounded-xl bg-mist/50" />
              ))}
            </div>
          ) : (
            LANDING_SECTIONS_META.map((section) => {
              const on = Boolean(visibility[section.key]);
              const busy = savingKey === section.key;
              return (
                <div
                  key={section.key}
                  className={cn(
                    "flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5",
                    !on && "bg-mist/20",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-ink">{t(section.labelKey)}</p>
                    {section.anchor ? (
                      <p className="mt-0.5 font-mono text-xs text-ash" dir="ltr">
                        {section.anchor}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge
                      status={on ? "active" : "default"}
                      label={on ? t("admin.landing.visible") : t("admin.landing.hidden")}
                    />
                    <Switch
                      checked={on}
                      disabled={busy || Boolean(savingKey && savingKey !== section.key)}
                      onChange={() => toggleSection(section.key)}
                      label={t(section.labelKey)}
                    />
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
