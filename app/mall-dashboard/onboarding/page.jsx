"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { menuApi } from "../../../features/menu/menu.api";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useToastStore } from "../../../components/ui/toastStore";
import { Button } from "../../../components/ui/Button";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { storedRefFromUploadResponse } from "../../../lib/api/menuAssetUpload";
import { readStoredAssetRef, resolveAssetUrl } from "../../../lib/api/assetUrl";
import { mallNeedsOnboarding, withMallOnboardingFlags } from "../../../lib/mall/mallOnboarding";

const STEPS = ["brand", "profile", "restaurant"];

export default function MallOnboardingPage() {
  const router = useRouter();
  const { t, isAr, dir } = useI18n();
  const pushToast = useToastStore((s) => s.push);

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mall, setMall] = useState({
    name: "",
    slug: "",
    description: "",
    logo: "",
    cover_image: "",
    settings: { template: "mall-browse", theme_color: "#00A082" },
  });
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("+964");
  const [menuName, setMenuName] = useState("");
  const [menuSlug, setMenuSlug] = useState("");

  useEffect(() => {
    menuApi
      .getMallSettings()
      .then((res) => {
        if (res?.mall) {
          const m = res.mall;
          if (m.settings?.onboarding_completed || !mallNeedsOnboarding(m)) {
            router.replace("/mall-dashboard");
            return;
          }
          setMall({
            name: m.name || "",
            slug: m.slug || "",
            description: m.description || "",
            logo: readStoredAssetRef(m.logo || ""),
            cover_image: readStoredAssetRef(m.cover_image || ""),
            settings: {
              template: m.settings?.template || "mall-browse",
              theme_color: m.settings?.theme_color || "#00A082",
            },
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  async function uploadAsset(kind, file) {
    const formData = new FormData();
    formData.append("kind", kind);
    formData.append("file", file);
    const res = await menuApi.uploadMallAsset(formData);
    return storedRefFromUploadResponse(res);
  }

  async function saveSettings(extra = {}) {
    const nextSettings = { ...mall.settings, ...extra };
    const payload = {
      name: mall.name,
      slug: mall.slug,
      description: mall.description,
      logo: mall.logo,
      cover_image: mall.cover_image,
      settings: withMallOnboardingFlags({ ...mall, settings: nextSettings }),
    };
    await menuApi.updateMallSettings(payload);
  }

  async function finishOnboarding(skippedRestaurant = true) {
    setSaving(true);
    try {
      await saveSettings({
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString(),
      });
      pushToast({
        title: isAr ? "تم إعداد المول" : "Mall setup complete",
        variant: "success",
      });
      router.replace(skippedRestaurant ? "/mall-dashboard" : "/mall-dashboard/restaurants");
    } catch (err) {
      pushToast({ title: err?.message || "Failed", variant: "danger" });
    } finally {
      setSaving(false);
    }
  }

  async function onNext() {
    if (step === 0) {
      if (!mall.logo) {
        pushToast({ title: isAr ? "ارفع شعار المول أولاً" : "Upload a mall logo first", variant: "danger" });
        return;
      }
      setSaving(true);
      try {
        await saveSettings();
        setStep(1);
      } catch (err) {
        pushToast({ title: err?.message || "Failed", variant: "danger" });
      } finally {
        setSaving(false);
      }
      return;
    }

    if (step === 1) {
      if (!mall.description?.trim()) {
        pushToast({ title: isAr ? "أضف وصفاً للمول" : "Add a mall description", variant: "danger" });
        return;
      }
      setSaving(true);
      try {
        await saveSettings();
        setStep(2);
      } catch (err) {
        pushToast({ title: err?.message || "Failed", variant: "danger" });
      } finally {
        setSaving(false);
      }
      return;
    }

    if (ownerName && ownerPhone && menuName && menuSlug) {
      setSaving(true);
      try {
        await menuApi.createMallRestaurant({
          owner_name: ownerName,
          owner_phone: ownerPhone,
          menu_name: menuName,
          menu_slug: menuSlug,
        });
        await finishOnboarding(false);
      } catch (err) {
        pushToast({ title: err?.message || "Failed", variant: "danger" });
        setSaving(false);
      }
      return;
    }

    await finishOnboarding(true);
  }

  if (loading) {
    return <div className="p-8 text-sm text-graphite">{t("settings.loading")}</div>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6" dir={dir}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-brand">
          {t("mallOnboarding.badge")}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-ink">{t("mallOnboarding.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("mallOnboarding.subtitle")}</p>
      </div>

      <div className="flex flex-wrap gap-3 text-sm">
        {STEPS.map((id, index) => (
          <span
            key={id}
            className={`rounded-full px-3 py-1 font-medium ${
              index === step ? "bg-brand text-white" : index < step ? "bg-emerald-100 text-emerald-800" : "bg-mist text-graphite"
            }`}
          >
            {t(`mallOnboarding.steps.${id}`)}
          </span>
        ))}
      </div>

      {step === 0 ? (
        <div className="space-y-4 rounded-2xl border border-black/8 bg-white p-6">
          <FloatingInput label={t("mallSettings.name")} value={mall.name} onChange={(e) => setMall((v) => ({ ...v, name: e.target.value }))} />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block rounded-xl border border-dashed border-black/15 p-4 text-center">
              <span className="text-sm font-medium">{t("mallSettings.logo")}</span>
              <input type="file" accept="image/*" className="mt-2 block w-full text-xs" onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const ref = await uploadAsset("logo", file);
                setMall((v) => ({ ...v, logo: ref }));
              }} />
              {mall.logo ? <img src={resolveAssetUrl(mall.logo)} alt="" className="mx-auto mt-3 h-16 w-16 rounded-xl object-cover" /> : null}
            </label>
            <label className="block rounded-xl border border-dashed border-black/15 p-4 text-center">
              <span className="text-sm font-medium">{t("mallSettings.cover")}</span>
              <input type="file" accept="image/*" className="mt-2 block w-full text-xs" onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const ref = await uploadAsset("cover", file);
                setMall((v) => ({ ...v, cover_image: ref }));
              }} />
            </label>
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-4 rounded-2xl border border-black/8 bg-white p-6">
          <textarea
            className="min-h-28 w-full rounded-xl border border-black/10 p-3 text-sm"
            placeholder={t("mallSettings.descriptionPlaceholder")}
            value={mall.description}
            onChange={(e) => setMall((v) => ({ ...v, description: e.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FloatingInput label={t("mallSettings.themeColor")} type="color" value={mall.settings.theme_color} onChange={(e) => setMall((v) => ({ ...v, settings: { ...v.settings, theme_color: e.target.value } }))} />
            <select className="h-12 rounded-xl border border-black/10 px-3 text-sm" value={mall.settings.template} onChange={(e) => setMall((v) => ({ ...v, settings: { ...v.settings, template: e.target.value } }))}>
              <option value="mall-browse">{t("mallSettings.templateDefault")}</option>
              <option value="mall-list">{t("mallSettings.templateList")}</option>
            </select>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-4 rounded-2xl border border-black/8 bg-white p-6">
          <p className="text-sm text-graphite">{t("mallOnboarding.restaurantHint")}</p>
          <FloatingInput label={t("mallOnboarding.ownerName")} value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
          <FloatingInput label={t("mallOnboarding.ownerPhone")} value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} />
          <FloatingInput label={t("mallOnboarding.menuName")} value={menuName} onChange={(e) => setMenuName(e.target.value)} />
          <FloatingInput label={t("mallOnboarding.menuSlug")} value={menuSlug} onChange={(e) => setMenuSlug(e.target.value)} />
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        {step > 0 ? (
          <Button type="button" variant="secondary" onClick={() => setStep((s) => s - 1)} disabled={saving}>
            {t("common.back")}
          </Button>
        ) : null}
        <Button type="button" onClick={() => void onNext()} disabled={saving}>
          {step === 2 ? t("mallOnboarding.finish") : t("common.next")}
        </Button>
        {step === 2 ? (
          <Button type="button" variant="secondary" onClick={() => void finishOnboarding(true)} disabled={saving}>
            {t("mallOnboarding.skipRestaurant")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
