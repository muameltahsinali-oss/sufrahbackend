"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../store/menuContext";
import { cn } from "../../../components/ui/cn";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { Skeleton } from "../../../components/ui/Skeleton";
import { useToastStore } from "../../../components/ui/toastStore";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { resolveThemeColors } from "../../../lib/menuSettings";
import { resolveAssetUrl } from "../../../lib/api/assetUrl";
import { useDashboardUxStore } from "../../../store/dashboardUxStore";
import { getAuthUser } from "../../../lib/authSession";

function ColorPicker({ id, value, onChange, ariaLabel, label }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-14 cursor-pointer rounded-xl border border-zinc-200 bg-white p-1 shadow-soft"
        aria-label={ariaLabel}
      />
      <FloatingInput id={id} label={label} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function UploadField({ id, label, hint, busy, disabled, onPick, hasValue, onClear, isAr }) {
  return (
    <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-zinc-900">{label}</div>
          <div className="mt-1 text-xs text-zinc-600">{hint}</div>
        </div>
        <Button type="button" variant="ghost" onClick={onClear} disabled={!hasValue || disabled || busy}>
          {isAr ? "مسح" : "Clear"}
        </Button>
      </div>
      <label
        htmlFor={id}
        className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-4 py-2 text-sm font-medium transition ${
          disabled || busy ? "cursor-not-allowed opacity-60" : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100"
        }`}
      >
        {busy ? (isAr ? "جارٍ الرفع..." : "Uploading...") : (isAr ? "اختيار صورة" : "Choose image")}
      </label>
      <input id={id} type="file" accept="image/*" onChange={onPick} disabled={disabled || busy} className="hidden" />
      <div className="text-xs text-zinc-500">{hasValue ? (isAr ? "تم حفظ الصورة بنجاح." : "Image uploaded successfully.") : (isAr ? "ماكو صورة مرفوعة بعد." : "No uploaded image yet.")}</div>
    </div>
  );
}

async function uploadImage({ menuId, kind, file }) {
  const form = new FormData();
  form.set("kind", kind);
  form.set("file", file);
  const json = await menuApi.uploadMenuAsset(menuId, form);
  return resolveAssetUrl(json?.data?.url);
}

export default function DesignTab({ embedded = false }) {
  const router = useRouter();
  const { t, isAr } = useI18n();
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
  const [initialSnapshot, setInitialSnapshot] = useState(null);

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

  const currentSnapshot = useMemo(
    () => ({
      primaryColor: String(primaryColor || "").trim() || "#FF7A00",
      secondaryColor: String(secondaryColor || "").trim(),
      accentColor: String(accentColor || "").trim(),
      logo: String(logo || "").trim(),
      cover: String(cover || "").trim(),
    }),
    [accentColor, cover, logo, primaryColor, secondaryColor],
  );

  const hasPendingChanges = useMemo(() => {
    if (!initialSnapshot) return false;
    return JSON.stringify(initialSnapshot) !== JSON.stringify(currentSnapshot);
  }, [currentSnapshot, initialSnapshot]);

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
      setLogo(resolveAssetUrl(settings.logo));
      setCover(resolveAssetUrl(settings.cover));
      setInitialSnapshot({
        primaryColor: String(settings.primaryColor || "#FF7A00"),
        secondaryColor: String(settings.secondaryColor || "").trim(),
        accentColor: String(settings.accentColor || "").trim(),
        logo: resolveAssetUrl(settings.logo),
        cover: resolveAssetUrl(settings.cover),
      });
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
    const uid = getAuthUser()?.id;
    if (uid) useDashboardUxStore.getState().markSetupDesignCustomizeFor(String(uid));
  }, []);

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
      setInitialSnapshot(currentSnapshot);
      const uid = getAuthUser()?.id;
      if (uid) useDashboardUxStore.getState().markSetupDesignCustomizeFor(String(uid));
      pushToast({ title: t("dash.home.saved"), message: t("app.toast.saved"), variant: "success" });
      window.setTimeout(() => setSuccess(""), 2000);
    } catch (e) {
      setError(e?.message || t("dash.home.saveFailed"));
      pushToast({ title: t("dash.home.saveFailed"), message: e?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setSaving(false);
    }
  }

  function applyPalette(palette) {
    setPrimaryColor(palette.primaryColor);
    setSecondaryColor(palette.secondaryColor || "");
    setAccentColor(palette.accentColor || "");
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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {!embedded ? (
            <>
              <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">{t("app.title")}</h1>
              <p className="mt-1 text-sm text-zinc-600">{t("app.subtitle")}</p>
            </>
          ) : null}
          {hasPendingChanges ? (
            <p className={cn("text-xs font-medium text-amber-700", !embedded && "mt-1")}>
              {isAr ? "عندك تغييرات غير محفوظة." : "You have unsaved appearance changes."}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              if (!initialSnapshot) return;
              setPrimaryColor(initialSnapshot.primaryColor);
              setSecondaryColor(initialSnapshot.secondaryColor);
              setAccentColor(initialSnapshot.accentColor);
              setLogo(initialSnapshot.logo);
              setCover(initialSnapshot.cover);
            }}
            disabled={!hasPendingChanges || saving}
          >
            {isAr ? "تراجع" : "Revert"}
          </Button>
          {!embedded ? (
            <Button type="button" variant="secondary" onClick={() => router.push("/dashboard")}>
              {t("common.back")}
            </Button>
          ) : null}
          <Button type="button" onClick={onSave} disabled={!isReady || !hasPendingChanges || saving || loading || uploadingLogo || uploadingCover} loading={saving}>
            {t("appearance.saveChanges")}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-zinc-900">{isAr ? "ألوان جاهزة سريعة" : "Quick ready palettes"}</div>
          <div className="mt-1 text-sm text-zinc-600">{isAr ? "اختيار سريع لباليتة متناسقة، وتكدر تعدلها بعدين." : "Pick a balanced palette quickly, then fine-tune it."}</div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { id: "warm", label: isAr ? "دافئ" : "Warm", primaryColor: "#C26A3D", secondaryColor: "#F4ECE3", accentColor: "#7A4D32" },
              { id: "fresh", label: isAr ? "منعش" : "Fresh", primaryColor: "#0F766E", secondaryColor: "#E8F5F3", accentColor: "#155E75" },
              { id: "classic", label: isAr ? "كلاسيكي" : "Classic", primaryColor: "#111827", secondaryColor: "#F3F4F6", accentColor: "#4B5563" },
            ].map((palette) => (
              <button
                key={palette.id}
                type="button"
                onClick={() => applyPalette(palette)}
                className="rounded-xl border border-zinc-200 bg-white p-3 text-start transition hover:border-zinc-300 hover:bg-zinc-50"
              >
                <div className="text-xs font-semibold text-zinc-800">{palette.label}</div>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="h-5 w-5 rounded-md border border-black/10" style={{ background: palette.primaryColor }} />
                  <span className="h-5 w-5 rounded-md border border-black/10" style={{ background: palette.secondaryColor }} />
                  <span className="h-5 w-5 rounded-md border border-black/10" style={{ background: palette.accentColor }} />
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {hydrated && !activeMenuId ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
          {t("app.selectMenu")}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}
      {success ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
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
            <div className="text-sm font-semibold text-zinc-900">{t("app.primaryCard")}</div>
            <div className="mt-1 text-sm text-zinc-600">{t("app.primaryHint")}</div>
          </CardHeader>
          <CardContent>
            <ColorPicker
              id="appearance-primary-color"
              value={primaryColor}
              onChange={setPrimaryColor}
              ariaLabel={t("app.colorAria")}
              label={t("app.primaryLabel")}
            />
            <div className="mt-2 text-xs text-zinc-500">{t("app.savedTo")} <span className="font-mono">settings.primaryColor</span>.</div>

            <div className="mt-6 space-y-4 rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-3">
              <ColorPicker
                id="appearance-secondary-color"
                value={secondaryColor || resolvedPalette.secondary}
                onChange={setSecondaryColor}
                ariaLabel={t("app.secondaryCard")}
                label={`${t("app.secondaryCard")} (hex)`}
              />
              <p className="text-xs text-zinc-500">{t("app.secondaryHint")}</p>
              <ColorPicker
                id="appearance-accent-color"
                value={accentColor || resolvedPalette.accent}
                onChange={setAccentColor}
                ariaLabel={t("app.accentCard")}
                label={`${t("app.accentCard")} (hex)`}
              />
              <p className="text-xs text-zinc-500">{t("app.accentHint")}</p>
              <button
                type="button"
                className="text-xs font-medium text-zinc-600 underline underline-offset-2 hover:text-zinc-900"
                onClick={() => {
                  setSecondaryColor("");
                  setAccentColor("");
                }}
              >
                {t("app.resetAutoPalette")}
              </button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900">{t("app.previewCard")}</div>
            <div className="mt-1 text-sm text-zinc-600">{t("app.previewSub")}</div>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-xs text-zinc-500">{t("app.palettePreviewHint")}</p>
            <div className="mb-3 flex flex-wrap gap-2">
              {[
                { label: t("common.primary"), color: resolvedPalette.primary },
                { label: t("app.secondaryShort"), color: resolvedPalette.secondary },
                { label: t("app.accentShort"), color: resolvedPalette.accent },
              ].map((sw) => (
                <div
                  key={sw.label}
                  className="flex items-center gap-2 rounded-lg border border-zinc-200/80 bg-white/80 px-2 py-1.5 text-[11px]"
                >
                  <span className="h-6 w-6 rounded-md border border-black/10 shadow-inner" style={{ background: sw.color }} />
                  <span className="font-medium text-zinc-700">{sw.label}</span>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border bg-zinc-50 p-4" style={previewStyle}>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 overflow-hidden rounded-xl border border-zinc-200 bg-white">
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logo} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-zinc-500">
                      {t("common.logo")}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-900">{t("common.menu")}</div>
                  <div className="text-xs text-zinc-600">
                    {t("common.primary")}: {resolvedPalette.primary}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-full px-2 py-1 text-[11px] text-white" style={{ background: resolvedPalette.primary }}>Burger</span>
                <span className="rounded-full px-2 py-1 text-[11px] text-zinc-700" style={{ background: resolvedPalette.secondary }}>Drinks</span>
                <span className="rounded-full px-2 py-1 text-[11px] text-white" style={{ background: resolvedPalette.accent }}>Dessert</span>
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
                <button
                  type="button"
                  className="rounded-full border px-4 py-2 text-xs font-semibold text-zinc-800"
                  style={{ borderColor: resolvedPalette.accent, background: resolvedPalette.secondary }}
                >
                  {isAr ? "زر ثانوي" : "Secondary button"}
                </button>
              </div>
              {cover ? (
                <div className="mt-3 overflow-hidden rounded-xl border border-zinc-200 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cover} alt="" className="h-28 w-full object-cover" />
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-zinc-300 bg-white px-3 py-8 text-center text-xs text-zinc-500">
                  {t("app.coverPlaceholder")}
                </div>
              )}
              <div className="mt-3 rounded-xl border border-zinc-200 bg-white p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-800">{isAr ? "مثال صنف" : "Sample item"}</span>
                  <span className="font-semibold text-zinc-900" style={{ color: resolvedPalette.primary }}>$8.50</span>
                </div>
                <p className="mt-1 text-[11px] text-zinc-500">{isAr ? "هنا توضيح مختصر للصنف لتحسين اتخاذ القرار." : "A short helpful description improves item clarity."}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900">{t("common.logo")}</div>
          </CardHeader>
          <CardContent className="space-y-3">
            <UploadField
              id="appearance-logo-upload"
              label={isAr ? "رفع الشعار" : "Upload logo"}
              hint={t("app.logoUpload")}
              busy={uploadingLogo}
              disabled={!isReady || saving}
              onPick={onPickLogo}
              hasValue={Boolean(logo)}
              onClear={() => setLogo("")}
              isAr={isAr}
            />
            <div className="text-xs text-zinc-500">{t("app.savedTo")} <span className="font-mono">settings.logo</span>.</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-zinc-900">{t("app.coverTitle")}</div>
          </CardHeader>
          <CardContent className="space-y-3">
            <UploadField
              id="appearance-cover-upload"
              label={isAr ? "رفع صورة الغلاف" : "Upload cover image"}
              hint={t("app.coverUpload")}
              busy={uploadingCover}
              disabled={!isReady || saving}
              onPick={onPickCover}
              hasValue={Boolean(cover)}
              onClear={() => setCover("")}
              isAr={isAr}
            />
            <div className="text-xs text-zinc-500">{t("app.savedTo")} <span className="font-mono">settings.cover</span>.</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
