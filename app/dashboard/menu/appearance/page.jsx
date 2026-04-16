"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../../store/menuContext";
import { Button } from "../../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { Skeleton } from "../../../../components/ui/Skeleton";
import { useToastStore } from "../../../../components/ui/toastStore";
import { menuApi } from "../../../../features/menu/menu.api";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { resolveThemeColors } from "../../../../lib/menuSettings";

function ColorPicker({ value, onChange, ariaLabel, label }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-14 cursor-pointer rounded-xl border border-zinc-200 bg-white p-1 shadow-soft dark:border-white/10 dark:bg-zinc-950"
        aria-label={ariaLabel}
      />
      <FloatingInput id="primaryColor" label={label} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

async function uploadImage({ menuId, kind, file }) {
  const form = new FormData();
  form.set("kind", kind);
  form.set("file", file);
  const json = await menuApi.uploadMenuAsset(menuId, form);
  return json?.data?.url || "";
}

export default function AppearancePage() {
  const router = useRouter();
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [primaryColor, setPrimaryColor] = useState("#FF7A00");
  const [secondaryColor, setSecondaryColor] = useState("");
  const [accentColor, setAccentColor] = useState("");
  const [logo, setLogo] = useState("");
  const [cover, setCover] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const activeMenuId = activeMenu?.id ? String(activeMenu.id) : "";
  const isReady = hydrated && Boolean(activeMenuId);

  const resolvedPalette = useMemo(
    () =>
      resolveThemeColors({
        primaryColor,
        secondaryColor,
        accentColor,
      }),
    [primaryColor, secondaryColor, accentColor],
  );

  const previewStyle = useMemo(() => {
    return {
      borderColor: resolvedPalette.primary,
      background: `linear-gradient(135deg, color-mix(in srgb, ${resolvedPalette.secondary} 35%, #fff) 0%, color-mix(in srgb, ${resolvedPalette.primary} 8%, #fafafa) 100%)`,
    };
  }, [resolvedPalette]);

  async function load() {
    if (!activeMenuId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await menuApi.getMenu(activeMenuId);
      const menu = res?.data;
      const settings = menu?.settings && typeof menu.settings === "object" ? menu.settings : {};

      setPrimaryColor(String(settings.primaryColor || "#FF7A00"));
      setSecondaryColor(String(settings.secondaryColor || "").trim());
      setAccentColor(String(settings.accentColor || "").trim());
      setLogo(String(settings.logo || ""));
      setCover(String(settings.cover || ""));
    } catch (e) {
      setError(e?.message || t("app.err.load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMenuId]);

  useEffect(() => {
    if (hydrated && !activeMenuId) router.replace("/dashboard");
  }, [hydrated, activeMenuId, router]);

  async function onSave() {
    if (!activeMenuId) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const body = {
        settings: {
          primaryColor: String(primaryColor || "").trim() || "#FF7A00",
          secondaryColor: String(secondaryColor || "").trim(),
          accentColor: String(accentColor || "").trim(),
          logo: logo || "",
          cover: cover || "",
        },
      };
      await menuApi.updateMenu(activeMenuId, body);
      setSuccess(t("app.saved"));
      pushToast({ title: t("dash.home.saved"), message: t("app.toast.saved"), variant: "success" });
      window.setTimeout(() => setSuccess(""), 2000);
    } catch (e) {
      setError(e?.message || t("dash.home.saveFailed"));
      pushToast({ title: t("dash.home.saveFailed"), message: e?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setSaving(false);
    }
  }

  async function onPickLogo(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      if (!activeMenuId) throw new Error(t("items.err.selectMenu"));
      setUploadingLogo(true);
      const url = await uploadImage({ menuId: activeMenuId, kind: "logo", file });
      setLogo(url);
      pushToast({ title: t("items.toast.uploaded"), message: t("app.toast.uploadLogo"), variant: "success" });
    } catch (err) {
      setError(err?.message || t("app.err.upload"));
      pushToast({ title: t("items.toast.uploadFail"), message: err?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  }

  async function onPickCover(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      if (!activeMenuId) throw new Error(t("items.err.selectMenu"));
      setUploadingCover(true);
      const url = await uploadImage({ menuId: activeMenuId, kind: "cover", file });
      setCover(url);
      pushToast({ title: t("items.toast.uploaded"), message: t("app.toast.uploadCover"), variant: "success" });
    } catch (err) {
      setError(err?.message || t("app.err.uploadCover"));
      pushToast({ title: t("items.toast.uploadFail"), message: err?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0" />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{t("app.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("app.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => router.push("/dashboard")}>
            {t("common.back")}
          </Button>
          <Button type="button" onClick={onSave} disabled={!isReady || saving || loading || uploadingLogo || uploadingCover} loading={saving}>
            {t("common.save")}
          </Button>
        </div>
      </div>

      {hydrated && !activeMenuId ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
          {t("app.selectMenu")}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">{error}</div>
      ) : null}
      {success ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200">
          {success}
        </div>
      ) : null}

      {hydrated && activeMenuId && loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("app.primaryCard")}</div>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("app.primaryHint")}</div>
          </CardHeader>
          <CardContent>
            <ColorPicker
              value={primaryColor}
              onChange={setPrimaryColor}
              ariaLabel={t("app.colorAria")}
              label={t("app.primaryLabel")}
            />
            <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              {t("app.savedTo")} <span className="font-mono">settings.primaryColor</span>.
            </div>

            <details className="group mt-6 rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
              <summary className="cursor-pointer list-none text-xs font-semibold text-zinc-700 outline-none marker:content-none dark:text-zinc-200 [&::-webkit-details-marker]:hidden">
                {t("app.secondaryCard")} · {t("app.accentCard")}
              </summary>
              <div className="mt-4 space-y-4">
                <ColorPicker
                  value={secondaryColor || resolvedPalette.secondary}
                  onChange={setSecondaryColor}
                  ariaLabel={t("app.secondaryCard")}
                  label={`${t("app.secondaryCard")} (hex)`}
                />
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t("app.secondaryHint")}</p>
                <ColorPicker
                  value={accentColor || resolvedPalette.accent}
                  onChange={setAccentColor}
                  ariaLabel={t("app.accentCard")}
                  label={`${t("app.accentCard")} (hex)`}
                />
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t("app.accentHint")}</p>
                <button
                  type="button"
                  className="text-xs font-medium text-zinc-600 underline underline-offset-2 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                  onClick={() => {
                    setSecondaryColor("");
                    setAccentColor("");
                  }}
                >
                  {t("app.resetAutoPalette")}
                </button>
              </div>
            </details>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("app.previewCard")}</div>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("app.previewSub")}</div>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">{t("app.palettePreviewHint")}</p>
            <div className="mb-3 flex flex-wrap gap-2">
              {[
                { label: t("common.primary"), color: resolvedPalette.primary },
                { label: t("app.secondaryShort"), color: resolvedPalette.secondary },
                { label: t("app.accentShort"), color: resolvedPalette.accent },
              ].map((sw) => (
                <div
                  key={sw.label}
                  className="flex items-center gap-2 rounded-lg border border-zinc-200/80 bg-white/80 px-2 py-1.5 text-[11px] dark:border-white/10 dark:bg-zinc-950/80"
                >
                  <span className="h-6 w-6 rounded-md border border-black/10 shadow-inner" style={{ background: sw.color }} />
                  <span className="font-medium text-zinc-700 dark:text-zinc-200">{sw.label}</span>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border bg-zinc-50 p-4 dark:bg-white/5" style={previewStyle}>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-950">
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logo} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-zinc-500 dark:text-zinc-300">
                      {t("common.logo")}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("common.menu")}</div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400">
                    {t("common.primary")}: {resolvedPalette.primary}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-full px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:brightness-110"
                  style={{
                    background: resolvedPalette.primary,
                    boxShadow: `0 0 20px color-mix(in srgb, ${resolvedPalette.accent} 45%, transparent)`,
                  }}
                >
                  {t("app.previewCta")}
                </button>
              </div>
              {cover ? (
                <div className="mt-3 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cover} alt="" className="h-28 w-full object-cover" />
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-zinc-300 bg-white px-3 py-8 text-center text-xs text-zinc-500 dark:border-white/15 dark:bg-zinc-950 dark:text-zinc-400">
                  {t("app.coverPlaceholder")}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("common.logo")}</div>
                <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("app.logoUpload")}</div>
              </div>
              <Button type="button" variant="ghost" onClick={() => setLogo("")} disabled={!logo || saving || uploadingLogo}>
                {t("common.clear")}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <input type="file" accept="image/*" onChange={onPickLogo} disabled={!isReady || saving || uploadingLogo} />
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              {t("app.savedTo")} <span className="font-mono">settings.logo</span>.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t("app.coverTitle")}</div>
                <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t("app.coverUpload")}</div>
              </div>
              <Button type="button" variant="ghost" onClick={() => setCover("")} disabled={!cover || saving || uploadingCover}>
                {t("common.clear")}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <input type="file" accept="image/*" onChange={onPickCover} disabled={!isReady || saving || uploadingCover} />
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              {t("app.savedTo")} <span className="font-mono">settings.cover</span>.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
