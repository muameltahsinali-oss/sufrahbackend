"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import QRCode from "qrcode";

import { useMenuStore } from "../../../store/menuStore";
import { useMenuContext } from "../../../store/menuContext";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useDashboardUxStore } from "../../../store/dashboardUxStore";
import ContextTip from "../../../components/dashboard/ContextTip";
import { menuApi } from "../../../features/menu/menu.api";
import { useToastStore } from "../../../components/ui/toastStore";
import { getAuthUser } from "../../../lib/authSession";
import ItemRow from "./ItemRow";

export default function ShareTab({ embedded = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const basePath = pathname?.startsWith("/tenant-dashboard") ? "/tenant-dashboard" : "/dashboard";
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const hydrate = useMenuContext((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace(basePath);
  }, [hydrated, activeMenu, router, basePath]);

  const currency = normalizeMenuSettings(
    activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {},
  ).currency;

  const formatPrice = useCallback(
    (value) => formatMenuCurrency(value, currency, locale === "ar" ? "ar" : "en"),
    [currency, locale],
  );

  const ensureLoaded = useMenuStore((s) => s.ensureLoaded);
  const categories = useMenuStore((s) => s.categories);
  const items = useMenuStore((s) => s.items);
  const loading = useMenuStore((s) => s.loading);
  const error = useMenuStore((s) => s.error);
  const lastPublishedAt = useMenuStore((s) => s.lastPublishedAt);
  const publishMenu = useMenuStore((s) => s.publishMenu);
  const [publishMsg, setPublishMsg] = useState("");
  const [publishing, setPublishing] = useState(false);
  const markProgress = useDashboardUxStore((s) => s.markProgress);
  const markOnboardingStepFor = useDashboardUxStore((s) => s.markOnboardingStepFor);
  const markSetupShareCompleteFor = useDashboardUxStore((s) => s.markSetupShareCompleteFor);
  const pushToast = useToastStore((s) => s.push);
  const [slugEnsuring, setSlugEnsuring] = useState(false);
  const ensureSlugAttemptedRef = useRef(false);
  const qrCanvasRef = useRef(null);

  useEffect(() => {
    ensureSlugAttemptedRef.current = false;
  }, [activeMenu?.id]);
  const liveMenuUrl = useMemo(() => {
    if (!activeMenu?.slug || typeof window === "undefined") return "";
    const slug = encodeURIComponent(String(activeMenu.slug));
    const base = `${window.location.origin}/${slug}`;
    const isMallRest = Boolean(activeMenu?.is_mall_restaurant);
    const mallSlug = activeMenu?.malls?.[0]?.slug;
    if (isMallRest && mallSlug) {
      return `${base}?mall=${encodeURIComponent(String(mallSlug))}&source=qr`;
    }
    return base;
  }, [activeMenu?.slug, activeMenu?.is_mall_restaurant, activeMenu?.malls]);

  const { itemsByCategoryId, uncategorized } = useMemo(() => {
    const map = new Map();
    for (const c of categories) map.set(c.id, []);
    const unc = [];

    for (const it of items) {
      if (it.categoryId && map.has(it.categoryId)) map.get(it.categoryId).push(it);
      else unc.push(it);
    }

    for (const [key, list] of map.entries()) {
      map.set(
        key,
        [...list].sort((a, b) => a.name.localeCompare(b.name)),
      );
    }
    unc.sort((a, b) => a.name.localeCompare(b.name));

    return { itemsByCategoryId: map, uncategorized: unc };
  }, [categories, items]);

  useEffect(() => {
    let cancelled = false;
    async function drawQr() {
      const canvas = qrCanvasRef.current;
      if (!canvas || !liveMenuUrl) return;
      try {
        await QRCode.toCanvas(canvas, liveMenuUrl, {
          width: 156,
          margin: 1,
          errorCorrectionLevel: "M",
        });
      } catch {
        if (!cancelled) {
          // keep UI usable even if QR generation fails
        }
      }
    }
    drawQr();
    return () => {
      cancelled = true;
    };
  }, [liveMenuUrl, qrCanvasRef]);

  useEffect(() => {
    const menuId = activeMenu?.id;
    if (!menuId) return;
    if (String(activeMenu?.slug || "").trim()) return;
    if (ensureSlugAttemptedRef.current) return;
    ensureSlugAttemptedRef.current = true;
    setSlugEnsuring(true);
    (async () => {
      try {
        const updated = await menuApi.updateMenu(menuId, { slug: null });
        if (updated?.data) setActiveMenu(updated.data);
      } catch {
        // keep preview usable even if slug creation fails
      } finally {
        setSlugEnsuring(false);
      }
    })();
  }, [activeMenu?.id, activeMenu?.slug, setActiveMenu]);

  function markShareDone() {
    const authUserId = getAuthUser()?.id;
    if (authUserId) markSetupShareCompleteFor(String(authUserId));
  }

  async function onPublish() {
    if (!activeMenu?.id) return;
    setPublishing(true);
    publishMenu();
    markProgress("published");
    markShareDone();
    const authUserId = getAuthUser()?.id;
    if (authUserId) {
      markOnboardingStepFor(authUserId, "published", true);
    }
    setPublishMsg(t("preview.publishedMsg"));
    window.setTimeout(() => setPublishMsg(""), 2500);
    setPublishing(false);
  }

  async function copyPublishLink() {
    if (!liveMenuUrl) return;
    try {
      await navigator.clipboard.writeText(liveMenuUrl);
      markShareDone();
      pushToast({ title: t("qr.toast.copiedTitle"), message: t("preview.linkCopied"), variant: "success" });
    } catch {
      pushToast({ title: t("qr.toast.copyFailedTitle"), message: t("qr.toast.copyFail"), variant: "danger" });
    }
  }

  function downloadPublishQr() {
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `tawlah-${activeMenu?.slug || "menu"}-qr.png`;
    a.click();
    pushToast({ title: t("qr.toast.downloadedTitle"), message: t("qr.toast.download"), variant: "success" });
  }

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
      </div>
      {hydrated && !activeMenu ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {t("preview.selectFirst")}
        </div>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        {!embedded ? (
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight text-zinc-900">{t("preview.title")}</h1>
            <p className="text-sm text-zinc-600">{t("preview.subtitle")}</p>
          </div>
        ) : (
          <div className="min-w-0" />
        )}

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <button
            type="button"
            onClick={onPublish}
            data-tour="menu-publish"
            disabled={publishing}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
          >
            {publishing ? t("preview.publishing") : t("preview.publish")}
          </button>
          {publishMsg ? (
            <div className="text-xs font-medium text-emerald-700">{publishMsg}</div>
          ) : lastPublishedAt ? (
            <div className="text-xs text-zinc-500">
              {t("preview.lastPublished")}{" "}
              <span className="font-medium text-zinc-700">
                {new Date(lastPublishedAt).toLocaleString(locale === "ar" ? "ar-IQ" : undefined)}
              </span>
            </div>
          ) : (
            <div className="text-xs text-zinc-500">{t("preview.notPublished")}</div>
          )}
        </div>
      </div>
      <ContextTip>{t("preview.publish.hint")}</ContextTip>

      {liveMenuUrl ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="text-sm font-semibold text-emerald-900">{t("preview.shareTitle")}</div>
          <div className="mt-1 text-sm text-emerald-800">{t("preview.shareSub")}</div>
          <div className="mt-3 grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
            <div className="w-fit rounded-lg bg-white p-2 shadow-sm">
              <canvas ref={(el) => (qrCanvasRef.current = el)} />
            </div>
            <div className="space-y-2">
              <div className="break-all rounded-md border border-emerald-200 bg-white px-3 py-2 text-sm text-zinc-700">
                {liveMenuUrl}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    markShareDone();
                    window.open(liveMenuUrl, "_blank", "noopener,noreferrer");
                  }}
                  className="inline-flex min-h-10 items-center justify-center rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
                >
                  {t("preview.openLive")}
                </button>
                <button type="button" onClick={copyPublishLink} className="inline-flex min-h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50">
                  {t("preview.copyLink")}
                </button>
                <button type="button" onClick={downloadPublishQr} className="inline-flex min-h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50">
                  {t("preview.downloadQr")}
                </button>
                <button type="button" onClick={() => router.push(`${basePath}/menu/qr`)} className="inline-flex min-h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50">
                  {t("preview.openQrPage")}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {slugEnsuring ? (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
          {t("common.loading")} - generating your menu link so QR can appear instantly.
        </div>
      ) : null}

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
          {t("preview.loading")}
        </div>
      ) : null}

      {categories.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <div className="text-sm font-semibold text-zinc-900">{t("preview.noCategories")}</div>
          <div className="mt-1 text-sm text-zinc-600">{t("preview.noCategories.hint")}</div>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <div className="text-sm font-semibold text-zinc-900">{t("preview.noItems")}</div>
          <div className="mt-1 text-sm text-zinc-600">{t("preview.noItems.hint")}</div>
        </div>
      ) : null}

      <div className="space-y-8">
        {categories.map((cat) => {
          const list = itemsByCategoryId.get(cat.id) ?? [];
          return (
            <section key={cat.id} className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-base font-semibold text-zinc-900">{cat.name}</div>
                  <div className="text-xs text-zinc-600">{t("preview.itemCount", { n: list.length })}</div>
                </div>
              </div>

              {list.length === 0 ? (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-4 text-sm text-zinc-600">
                  {t("preview.noInCategory")}
                </div>
              ) : (
                <div className="space-y-2">
                  {list.map((item) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      formatPrice={formatPrice}
                      unavailableLabel={t("preview.unavailable")}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}

        {uncategorized.length > 0 ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-base font-semibold text-zinc-900">{t("preview.uncategorized")}</div>
                <div className="text-xs text-zinc-600">{t("preview.itemCount", { n: uncategorized.length })}</div>
              </div>
            </div>
            <div className="space-y-2">
              {uncategorized.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  formatPrice={formatPrice}
                  unavailableLabel={t("preview.unavailable")}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
