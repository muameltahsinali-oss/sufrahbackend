"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { useMenuContext } from "../../../../store/menuContext";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { Button } from "../../../../components/ui/Button";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { useToastStore } from "../../../../components/ui/toastStore";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { menuApi } from "../../../../features/menu/menu.api";

export default function TenantMenuQrPage() {
  const router = useRouter();
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);

  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const hydrate = useMenuContext((s) => s.hydrate);

  const canvasRef = useRef(null);
  const [size, setSize] = useState(320);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [slugEnsuring, setSlugEnsuring] = useState(false);
  const ensureAttemptedRef = useRef(false);

  useEffect(() => {
    ensureAttemptedRef.current = false;
  }, [activeMenu?.id]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace("/tenant-dashboard");
  }, [hydrated, activeMenu, router]);

  const url = useMemo(() => {
    if (!activeMenu?.slug) return "";
    if (typeof window === "undefined") return "";
    const isMallRest = activeMenu.malls_count > 0 || (activeMenu.malls && activeMenu.malls.length > 0);
    if (isMallRest && activeMenu.malls?.[0]?.slug) {
      return `${window.location.origin}/menu/${encodeURIComponent(activeMenu.slug)}?mall=${encodeURIComponent(activeMenu.malls[0].slug)}`;
    }
    return `${window.location.origin}/${encodeURIComponent(activeMenu.slug)}`;
  }, [activeMenu?.slug, activeMenu?.malls_count, activeMenu?.malls]);

  useEffect(() => {
    const menuId = activeMenu?.id;
    if (!menuId) return;
    if (String(activeMenu?.slug || "").trim()) return;
    if (ensureAttemptedRef.current) return;
    ensureAttemptedRef.current = true;
    setSlugEnsuring(true);
    (async () => {
      try {
        const updated = await menuApi.updateMenu(menuId, { slug: null });
        if (updated?.data) setActiveMenu(updated.data);
      } catch (e) {
        setError(e?.message || t("preview.noSlug"));
      } finally {
        setSlugEnsuring(false);
      }
    })();
  }, [activeMenu?.id, activeMenu?.slug, setActiveMenu, t]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setError("");
      if (!url || !canvasRef.current) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        await QRCode.toCanvas(canvasRef.current, url, {
          width: size,
          margin: 2,
          errorCorrectionLevel: "M",
        });
      } catch (e) {
        if (!cancelled) setError(e?.message || t("qr.err.gen"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [url, size, t]);

  function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `tawlah-${activeMenu?.slug || "menu"}-qr.png`;
    a.click();
    pushToast({ title: t("qr.toast.downloadedTitle"), message: t("qr.toast.download"), variant: "success" });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      pushToast({ title: t("qr.toast.copiedTitle"), message: t("qr.toast.copied"), variant: "success" });
    } catch {
      pushToast({ title: t("qr.toast.copyFailedTitle"), message: t("qr.toast.copyFail"), variant: "danger" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0" />
      </div>
      <div className="min-w-0">
        <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">{t("qr.title")}</h1>
        <p className="mt-1 text-sm text-zinc-600">
          {t("qr.subtitle")}
        </p>
      </div>

      {activeMenu?.malls?.length > 0 && (
        <div className="rounded-xl border border-indigo-150 bg-indigo-50/50 p-4 text-sm text-indigo-900 flex items-start gap-2" dir="rtl">
          <span className="text-lg">ℹ️</span>
          <div>
            <p className="font-semibold text-indigo-950">رمز الاستجابة السريع مرتبط بالمول</p>
            <p className="mt-0.5 text-indigo-800 text-xs">
              هذا الرمز سيوجه الزوار مباشرة إلى صفحة مطعمك داخل المول الموحد <span className="font-bold">({activeMenu.malls[0].name})</span> لضمان تجربة تصفح متكاملة بدون طلبات خارجية.
            </p>
          </div>
        </div>
      )}

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900">{t("qr.preview")}</div>
            <div className="mt-1 text-sm text-zinc-600">{t("qr.previewSub")}</div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-4">
              <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-soft">
                <canvas ref={canvasRef} />
              </div>
              {slugEnsuring ? (
                <div className="text-xs text-zinc-600">Generating your slug automatically...</div>
              ) : null}

              <div className="flex flex-wrap gap-2">
                <Button onClick={download} disabled={loading || !url}>
                  {t("qr.download")}
                </Button>
                <Button variant="secondary" onClick={copy} disabled={!url}>
                  {t("qr.copyLink")}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900">{t("qr.linkTitle")}</div>
            <div className="mt-1 text-sm text-zinc-600">{t("qr.linkSub")}</div>
          </CardHeader>
          <CardContent className="space-y-3">
            <FloatingInput id="menu-url" label={t("common.url")} value={url} readOnly />
            <div className="grid gap-3 sm:grid-cols-2">
              <FloatingInput
                id="qr-size"
                label={t("qr.size")}
                type="number"
                value={String(size)}
                onChange={(e) => setSize(Math.max(200, Math.min(800, Number(e.target.value) || 320)))}
              />
              <div className="rounded-2xl border border-zinc-200/70 bg-white p-4 text-sm text-zinc-700 shadow-soft">
                <div className="font-semibold">{t("qr.tip")}</div>
                <div className="mt-1 text-zinc-600">
                  {t("qr.tipBody")}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
