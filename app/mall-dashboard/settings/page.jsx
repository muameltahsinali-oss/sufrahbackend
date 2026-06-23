"use client";

import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useToastStore } from "../../../components/ui/toastStore";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { Button } from "../../../components/ui/Button";
import { cn } from "../../../components/ui/cn";
import MallRenderer from "../../../components/mall/MallRenderer";
import { resolveAssetUrl, toStoredAssetRef } from "../../../lib/api/assetUrl";
import { withMallOnboardingFlags } from "../../../lib/mall/mallOnboarding";

function SelectField({ value, onChange, label, disabled, children, dir }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={cn(
          "h-12 w-full appearance-none rounded-xl border border-zinc-200 bg-white px-3 pt-4 text-sm text-zinc-900 shadow-sm outline-none transition",
          "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
          disabled && "bg-zinc-50 text-zinc-400 cursor-not-allowed border-zinc-200"
        )}
      >
        {children}
      </select>
      <label className={cn(
        "pointer-events-none absolute top-2 text-xs font-semibold text-zinc-500",
        dir === "rtl" ? "right-3" : "left-3"
      )}>
        {label}
      </label>
      <svg
        viewBox="0 0 24 24"
        className={cn(
          "pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500",
          dir === "rtl" ? "left-3" : "right-3"
        )}
        fill="none"
        aria-hidden="true"
      >
        <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function MallSettingsPage() {
  const { t, dir } = useI18n();
  const searchParams = useSearchParams();
  const isOnboarding = searchParams?.get("onboarding") === "1";
  const pushToast = useToastStore((s) => s.push);

  const [mall, setMall] = useState({
    name: "",
    slug: "",
    description: "",
    logo: "",
    cover_image: "",
    settings: {
      template: "mall-browse",
      theme_color: "#00A082"
    }
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  useEffect(() => {
    menuApi.getMallSettings()
      .then(res => {
        if (res?.mall) {
          setMall({
            name: res.mall.name || "",
            slug: res.mall.slug || "",
            description: res.mall.description || "",
            logo: toStoredAssetRef(res.mall.logo || ""),
            cover_image: toStoredAssetRef(res.mall.cover_image || ""),
            settings: {
              ...(res.mall.settings || {}),
              template: res.mall.settings?.template || "mall-browse",
              theme_color: res.mall.settings?.theme_color || "#00A082",
              geo_lat: res.mall.settings?.geo_lat ?? "",
              geo_lng: res.mall.settings?.geo_lng ?? "",
            }
          });
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setErrorMsg(err?.message || t("settings.err.load"));
        setLoading(false);
      });
  }, [t]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMall(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTemplateChange = (e) => {
    const { value } = e.target;
    setMall(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        template: value
      }
    }));
  };

  const handleColorChange = (e) => {
    const { value } = e.target;
    setMall(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme_color: value
      }
    }));
  };

  const handleGeoChange = (e) => {
    const { name, value } = e.target;
    setMall((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [name]: value,
      },
    }));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append("kind", "logo");
      formData.append("file", file);
      
      const res = await menuApi.uploadMallAsset(formData);
      if (res?.url || res?.path) {
        setMall(prev => ({
          ...prev,
          logo: toStoredAssetRef(res.path ? `/storage/${String(res.path).replace(/^\/+/, "")}` : res.url),
        }));
        pushToast({ title: t("mallSettings.toast.logoUploaded"), variant: "success" });
      }
    } catch (err) {
      console.error(err);
      pushToast({ title: t("mallSettings.toast.uploadFailed"), message: err?.message, variant: "danger" });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const formData = new FormData();
      formData.append("kind", "cover");
      formData.append("file", file);
      
      const res = await menuApi.uploadMallAsset(formData);
      if (res?.url || res?.path) {
        setMall(prev => ({
          ...prev,
          cover_image: toStoredAssetRef(res.path ? `/storage/${String(res.path).replace(/^\/+/, "")}` : res.url),
        }));
        pushToast({ title: t("mallSettings.toast.coverUploaded"), variant: "success" });
      }
    } catch (err) {
      console.error(err);
      pushToast({ title: t("mallSettings.toast.uploadFailed"), message: err?.message, variant: "danger" });
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    menuApi.updateMallSettings({
      ...mall,
      settings: withMallOnboardingFlags(mall),
    })
      .then(() => {
        pushToast({ title: t("mallSettings.toast.saved"), variant: "success" });
        setSaving(false);
      })
      .catch(err => {
        console.error(err);
        setErrorMsg(err?.message || t("tenantSettings.toast.error"));
        pushToast({ title: t("tenantSettings.toast.error"), message: err?.message, variant: "danger" });
        setSaving(false);
      });
  };

  const previewMallData = useMemo(() => {
    return {
      name: mall.name || t("mallSettings.namePlaceholder"),
      slug: mall.slug,
      description: mall.description,
      logo: mall.logo,
      cover_image: mall.cover_image,
      settings: mall.settings,
      categories: [],
      menus: []
    };
  }, [mall, t]);

  if (loading) {
    return (
      <div className="space-y-6 max-w-3xl">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-black/5" />
        <div className="h-96 animate-pulse rounded-2xl bg-black/5" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900">{t("mallSettings.title")}</h1>
        <p className="mt-1 text-sm text-zinc-600">
          {t("mallSettings.subtitle")}
        </p>
      </div>

      {isOnboarding ? (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          أكمل إعداد ملف المول: أضف الشعار، الوصف، اللون، والقالب ثم احفظ الإعدادات.
        </div>
      ) : null}

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center gap-2">
          <span>⚠️</span> {errorMsg}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-[minmax(0,_1fr)_22rem] xl:grid-cols-[minmax(0,_1fr)_24rem]">
        {/* Form Container */}
        <form onSubmit={handleSubmit} className="min-w-0 max-w-xl space-y-6">
          {/* Identity Section */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{t("tenantSettings.brandInfo")}</h2>
            
            <FloatingInput
              id="mall-name"
              label={t("mallSettings.name")}
              name="name"
              required
              value={mall.name}
              onChange={handleChange}
              placeholder={t("mallSettings.namePlaceholder")}
            />

            <div>
              <div className="flex rounded-xl border border-zinc-200 overflow-hidden bg-zinc-50 focus-within:border-zinc-300 focus-within:ring-2 focus-within:ring-zinc-900/10 transition">
                <span className="bg-zinc-100/80 px-3 py-3 text-sm text-zinc-500 select-none border-zinc-200 border-e" dir="ltr">
                  tawlah.rest/mall/
                </span>
                <input
                  type="text"
                  name="slug"
                  required
                  value={mall.slug}
                  onChange={(e) => setMall(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") }))}
                  placeholder="al-jadryah"
                  className="flex-1 bg-transparent px-3 py-3 text-sm outline-none text-zinc-900"
                  dir="ltr"
                />
              </div>
              <p className="mt-1.5 text-xs text-zinc-500">
                {t("mallSettings.slugHint")}
              </p>
            </div>

            {/* Description Textarea */}
            <div className="relative">
              <textarea
                id="mall-desc"
                value={mall.description}
                onChange={handleChange}
                name="description"
                placeholder=" "
                rows={3}
                className={cn(
                  "peer w-full rounded-xl border border-zinc-200 bg-white px-3 pt-5 pb-2 text-sm text-zinc-900 shadow-sm outline-none transition resize-none",
                  "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
                )}
              />
              <label
                htmlFor="mall-desc"
                className={cn(
                  "pointer-events-none absolute top-3 text-sm text-zinc-500 transition-all duration-200",
                  "left-3 origin-left rtl:left-auto rtl:right-3 rtl:origin-right",
                  "peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100",
                  "peer-focus:-translate-y-2 peer-focus:scale-90 peer-focus:text-zinc-700",
                  mall.description ? "-translate-y-2 scale-90 text-zinc-700" : ""
                )}
              >
                {t("mallSettings.description")}
              </label>
            </div>
          </div>

          {/* Asset Uploads */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{t("tenantSettings.logosBanners")}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Logo Field */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500">{t("mallSettings.logo")}</label>
                <div className="flex items-center gap-3 p-3 border border-zinc-200 rounded-xl bg-zinc-50">
                  <div className="relative w-14 h-14 rounded-xl border border-zinc-200 bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                    {mall.logo ? (
                      <img src={resolveAssetUrl(mall.logo)} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-xl">🏪</span>
                    )}
                    {uploadingLogo && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      id="mall-logo-input"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                      disabled={uploadingLogo}
                    />
                    <button
                      type="button"
                      onClick={() => document.getElementById("mall-logo-input").click()}
                      disabled={uploadingLogo}
                      className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg shadow-sm transition active:scale-[0.98] disabled:opacity-50 hover:cursor-pointer"
                    >
                      {uploadingLogo ? t("settings.loading") : t("mallSettings.selectLogo")}
                    </button>
                    <p className="mt-1 text-[9px] text-zinc-400">{t("mallSettings.uploadHint")}</p>
                  </div>
                </div>
              </div>

              {/* Cover Field */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500">{t("mallSettings.cover")}</label>
                <div className="flex items-center gap-3 p-3 border border-zinc-200 rounded-xl bg-zinc-50">
                  <div className="relative w-20 h-14 rounded-xl border border-zinc-200 bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                    {mall.cover_image ? (
                      <img src={resolveAssetUrl(mall.cover_image)} alt="Cover" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-lg">🖼️</span>
                    )}
                    {uploadingCover && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      id="mall-cover-input"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                      disabled={uploadingCover}
                    />
                    <button
                      type="button"
                      onClick={() => document.getElementById("mall-cover-input").click()}
                      disabled={uploadingCover}
                      className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg shadow-sm transition active:scale-[0.98] disabled:opacity-50 hover:cursor-pointer"
                    >
                      {uploadingCover ? t("settings.loading") : t("mallSettings.selectCover")}
                    </button>
                    <p className="mt-1 text-[9px] text-zinc-400">{t("mallSettings.uploadHint")}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Brand Customization */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{t("mallSettings.themeColor")}</h2>
            
            <div>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={mall.settings?.theme_color || "#00A082"}
                  onChange={handleColorChange}
                  className="h-10 w-12 cursor-pointer rounded-xl border border-zinc-200 bg-white"
                />
                <input
                  type="text"
                  value={mall.settings?.theme_color || "#00A082"}
                  onChange={handleColorChange}
                  placeholder="#00A082"
                  className="h-10 flex-1 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-mono focus:border-zinc-300 focus:outline-none"
                  dir="ltr"
                />
              </div>
              <p className="mt-1.5 text-xs text-zinc-500">
                {t("mallSettings.themeColorHint")}
              </p>
            </div>

            <SelectField
              label={t("mallSettings.template")}
              value={mall.settings?.template || "mall-browse"}
              onChange={handleTemplateChange}
              dir={dir}
            >
              <option value="mall-browse">{t("mallSettings.templateDefault")}</option>
              <option value="mall-list">{t("mallSettings.templateList")}</option>
            </SelectField>
            <p className="text-xs text-zinc-500">
              {t("mallSettings.templateHint")}
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">الموقع الجغرافي (اختياري)</h2>
            <p className="text-xs text-zinc-500">
              يُستخدم لترتيب المطاعم حسب قرب الزائر من موقع المول في الواجهة العامة.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FloatingInput
                id="mall-geo-lat"
                label="خط العرض"
                name="geo_lat"
                value={mall.settings?.geo_lat || ""}
                onChange={handleGeoChange}
                placeholder="33.3152"
                dir="ltr"
              />
              <FloatingInput
                id="mall-geo-lng"
                label="خط الطول"
                name="geo_lng"
                value={mall.settings?.geo_lng || ""}
                onChange={handleGeoChange}
                placeholder="44.3661"
                dir="ltr"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-2 pt-2">
            <Button type="submit" loading={saving} disabled={saving || !mall.name.trim()}>
              {t("mallSettings.saveBtn")}
            </Button>
          </div>
        </form>

        {/* Live Preview Column */}
        <div className="rounded-2xl border border-zinc-200/70 bg-white p-3 shadow-soft md:sticky md:top-24 md:self-start">
          <div className="mb-2 text-xs font-semibold text-zinc-500">{t("tenantSettings.livePreview")}</div>
          <div className="mx-auto w-[min(100%,360px)] rounded-[2.7rem] border-[12px] border-zinc-800 bg-zinc-800 p-1.5 shadow-2xl">
            <div className="relative isolate h-[680px] overflow-hidden rounded-[1.8rem] bg-white [transform:translateZ(0)]">
              <div className="h-full overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable]">
                <MallRenderer mall={previewMallData} embedded />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
