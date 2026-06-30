"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMenuContext } from "../../../../store/menuContext";
import { useUserPlanStore } from "../../../../store/userPlanStore";
import { menuApi } from "../../../../features/menu/menu.api";
import { Button } from "../../../../components/ui/Button";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { cn } from "../../../../components/ui/cn";
import { useToastStore } from "../../../../components/ui/toastStore";
import MenuRenderer from "../../../../components/menu/MenuRenderer";
import { normalizeMenuSettings } from "../../../../lib/menuSettings";
import { uploadMenuImage } from "../../../../lib/api/menuAssetUpload";
import { readStoredAssetRef } from "../../../../lib/api/assetUrl";
import AssetImage from "../../../../components/ui/AssetImage";
import { Switch } from "../../../../components/ui/Switch";
import { manualAcceptingOrders } from "../../../../lib/menuOperatingStatus";
import { useI18n } from "../../../../lib/i18n/useI18n";
import MenuLanguagesSetting from "../../../../components/dashboard/MenuLanguagesSetting";
import LocaleContentTabs from "../../../../components/dashboard/LocaleContentTabs";
import DeliveryZonesPanel from "../../../../components/dashboard/DeliveryZonesPanel";
import FulfillmentMethodsPanel from "../../../../components/dashboard/FulfillmentMethodsPanel";
import OrderPaymentTimingSetting from "../../../../components/dashboard/OrderPaymentTimingSetting";
import { useLocaleStore } from "../../../../store/localeStore";
import { normalizeDeliverySettings } from "../../../../lib/menu/deliveryZones";
import { normalizeFulfillmentMethods } from "../../../../lib/menu/fulfillmentOptions";

const MODE_IDS = /** @type {const} */ (["online", "internal", "both"]);
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

function SelectField({ value, onChange, label, disabled, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={cn(
          "h-12 w-full appearance-none rounded-xl border border-zinc-200 bg-white px-3 pt-4 text-sm text-zinc-900 shadow-sm outline-none transition",
          "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
          disabled && "bg-zinc-50 text-zinc-400 cursor-not-allowed border-zinc-200",
        )}
      >
        {children}
      </select>
      <label className="pointer-events-none absolute left-3 top-2 text-xs font-semibold text-zinc-500">
        {label}
      </label>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
        fill="none"
        aria-hidden="true"
      >
        <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function buildPreviewDataFromAuthMenu(menu, categoriesRes, itemsRes, mall = null) {
  const baseMenu = menu && typeof menu === "object" ? menu : {};
  const categories = Array.isArray(categoriesRes?.data) ? categoriesRes.data : [];
  const items = Array.isArray(itemsRes?.data) ? itemsRes.data : [];

  const grouped = new Map();
  for (const cat of categories) {
    const id = String(cat?.id ?? "");
    if (!id) continue;
    grouped.set(id, {
      id: cat.id,
      name: String(cat?.name ?? ""),
      translations: cat?.translations ?? null,
      image: cat?.image ?? null,
      items: [],
    });
  }

  for (const item of items) {
    const categoryId = String(item?.category_id ?? "");
    if (!grouped.has(categoryId)) continue;
    grouped.get(categoryId).items.push({
      id: item.id,
      name: String(item?.name ?? ""),
      description: String(item?.description ?? ""),
      contents: String(item?.contents ?? ""),
      price: item?.price,
      image: item?.image ?? null,
      available: Boolean(item?.available),
      option_groups: Array.isArray(item?.option_groups) ? item.option_groups : [],
      translations: item?.translations ?? null,
    });
  }

  const mallTemplate = mall?.settings?.template || "mall-browse";

  return {
    menu: {
      id: baseMenu.id,
      name: String(baseMenu?.name ?? ""),
      slug: String(baseMenu?.slug ?? ""),
      phone: baseMenu?.phone ?? null,
      whatsapp: baseMenu?.whatsapp ?? null,
      template: mall ? mallTemplate : (baseMenu?.template ?? null),
      mode: baseMenu?.mode ?? null,
      settings: baseMenu?.settings ?? {},
      created_at: baseMenu?.created_at ?? null,
      is_mall_mode: Boolean(mall),
      mall: mall || null,
    },
    categories: Array.from(grouped.values()),
  };
}

export default function TenantMenuSettingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);

  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [mode, setMode] = useState("online");
  const [googleMapLink, setGoogleMapLink] = useState("");
  const [baseSettings, setBaseSettings] = useState(() => normalizeMenuSettings({}));
  const [previewData, setPreviewData] = useState(null);
  const loadRequestRef = useRef(0);

  // New brand customization states
  const [logo, setLogo] = useState("");
  const [cover, setCover] = useState("");
  const [description, setDescription] = useState("");
  const [mallPreview, setMallPreview] = useState(null);
  const [instagram, setInstagram] = useState("");
  const [website, setWebsite] = useState("");
  const [operatingHours, setOperatingHours] = useState([]);
  const [acceptingOrders, setAcceptingOrders] = useState(true);
  const [deliverySettings, setDeliverySettings] = useState(() => normalizeDeliverySettings({}));
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const { storedRef } = await uploadMenuImage(activeMenu.id, "logo", file);
      setLogo(storedRef);
      pushToast({ title: t("tenantSettings.toast.logoUploaded"), variant: "success" });
    } catch (err) {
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
      const { storedRef } = await uploadMenuImage(activeMenu.id, "cover", file);
      setCover(storedRef);
      pushToast({ title: t("tenantSettings.toast.coverUploaded"), variant: "success" });
    } catch (err) {
      pushToast({ title: t("mallSettings.toast.uploadFailed"), message: err?.message, variant: "danger" });
    } finally {
      setUploadingCover(false);
    }
  };

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  useEffect(() => {
    if (hydrated && !activeMenu?.id) router.replace("/dashboard");
  }, [hydrated, activeMenu, router]);

  const applyMenuData = useCallback((m) => {
    if (!m) return;
    setName(String(m.name ?? ""));
    setSlug(String(m.slug ?? ""));
    setPhone(String(m.phone ?? ""));
    setWhatsapp(String(m.whatsapp ?? ""));
    setMode(String(m.mode || "online"));

    const normalized = normalizeMenuSettings(m.settings && typeof m.settings === "object" ? m.settings : {});
    setBaseSettings(normalized);
    setGoogleMapLink(normalized.googleMapLink || "");
    setLogo(normalized.logo || "");
    setCover(normalized.cover || "");
    setDescription(normalized.description || "");
    setInstagram(normalized.instagram || "");
    setWebsite(normalized.website || "");

    const rawHours = normalized.operating_hours || [];
    const mergedHours = DAYS.map(day => {
      const found = rawHours.find(h => String(h.day).toLowerCase() === day);
      return found ? {
        day,
        open: found.open || "09:00",
        close: found.close || "22:00",
        closed: Boolean(found.closed),
      } : {
        day,
        open: "09:00",
        close: "22:00",
        closed: false,
      };
    });
    setOperatingHours(mergedHours);
    setAcceptingOrders(manualAcceptingOrders(normalized));
    setDeliverySettings(normalized.delivery ?? normalizeDeliverySettings({}));
  }, []);

  const loadMenu = useCallback(async () => {
    const id = activeMenu?.id;
    if (!id) return;
    const requestId = loadRequestRef.current + 1;
    loadRequestRef.current = requestId;
    setError("");
    setLoading(true);
    try {
      const json = await menuApi.getMenu(id);
      if (loadRequestRef.current !== requestId) return;
      const m = json?.data;
      if (m) {
        applyMenuData(m);
        const mallFromMenu =
          Array.isArray(m?.malls) && m.malls.length > 0
            ? m.malls[0]
            : Array.isArray(activeMenu?.malls) && activeMenu.malls.length > 0
              ? activeMenu.malls[0]
              : null;
        let mallMeta = mallFromMenu;
        if (mallFromMenu?.slug) {
          try {
            const mallRes = await menuApi.getPublicMall(mallFromMenu.slug);
            if (mallRes?.data) mallMeta = mallRes.data;
          } catch {
            // Keep menu-linked mall metadata when public endpoint is unavailable.
          }
        }
        if (loadRequestRef.current !== requestId) return;
        setMallPreview(mallMeta);
        const [categoriesRes, itemsRes] = await Promise.all([
          menuApi.getCategories(id),
          menuApi.getItems(id),
        ]);
        if (loadRequestRef.current !== requestId) return;
        setPreviewData(buildPreviewDataFromAuthMenu(m, categoriesRes, itemsRes, mallMeta));
      }
    } catch (e) {
      if (loadRequestRef.current !== requestId) return;
      setError(e?.message || t("tenantSettings.err.load"));
      applyMenuData(activeMenu);
      setPreviewData(null);
    } finally {
      if (loadRequestRef.current !== requestId) return;
      setLoading(false);
    }
  }, [activeMenu, applyMenuData, t]);

  useEffect(() => {
    if (activeMenu?.id) loadMenu();
  }, [activeMenu?.id, loadMenu]);

  const activeMall = useMemo(() => {
    if (mallPreview) return mallPreview;
    if (Array.isArray(activeMenu?.malls) && activeMenu.malls.length > 0) return activeMenu.malls[0];
    return null;
  }, [mallPreview, activeMenu]);

  const publicMenuUrl = useMemo(() => {
    if (typeof window === "undefined" || !slug.trim()) return "";
    if (activeMall?.slug) {
      return `${window.location.origin}/${encodeURIComponent(slug.trim())}?mall=${encodeURIComponent(activeMall.slug)}`;
    }
    return `${window.location.origin}/${encodeURIComponent(slug.trim())}`;
  }, [slug, activeMall]);

  const handleHoursChange = (index, field, value) => {
    setOperatingHours(prev => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        [field]: value,
      };
      return copy;
    });
  };

  const previewSettings = useMemo(() => {
    return normalizeMenuSettings({
      ...baseSettings,
      logo,
      cover,
      description,
      instagram,
      website,
      operating_hours: operatingHours,
      accepting_orders: acceptingOrders,
      delivery: deliverySettings,
    });
  }, [baseSettings, logo, cover, description, instagram, website, operatingHours, acceptingOrders, deliverySettings]);

  const previewLocale = useLocaleStore((s) => s.locale);
  const setPreviewLocale = useLocaleStore((s) => s.setLocale);

  const translationCatalog = useMemo(() => {
    if (!previewData?.categories) return { categories: [], items: [] };
    const categories = previewData.categories.map((c) => ({
      id: c.id,
      name: c.name,
      translations: c.translations ?? null,
    }));
    const items = previewData.categories.flatMap((c) =>
      (c.items ?? []).map((it) => ({
        id: it.id,
        category_id: c.id,
        name: it.name,
        description: it.description ?? "",
        contents: it.contents ?? "",
        price: it.price,
        compare_at_price: it.compare_at_price ?? null,
        image: it.image ?? null,
        available: it.available !== false,
        translations: it.translations ?? null,
        option_groups: it.option_groups ?? [],
      })),
    );
    return { categories, items };
  }, [previewData]);

  async function applyFullMenuTranslation(_data) {
    const id = activeMenu?.id;
    if (!id) return;
    pushToast({ title: t("menuLanguages.translateDone"), variant: "success" });
    await loadMenu();
  }

  async function onSubmit(e) {
    e.preventDefault();
    const id = activeMenu?.id;
    if (!id) return;
    setError("");
    setSaving(true);
    try {
      const mergedSettings = normalizeMenuSettings({
        ...baseSettings,
        googleMapLink: googleMapLink.trim(),
        logo: logo.trim(),
        cover: cover.trim(),
        description: description.trim(),
        instagram: instagram.trim(),
        website: website.trim(),
        operating_hours: operatingHours,
        accepting_orders: acceptingOrders,
        delivery: deliverySettings,
      });
      const payload = {
        name: name.trim(),
        slug: slug.trim() || null,
        phone: phone.trim() || null,
        whatsapp: whatsapp.trim() || null,
        mode,
        settings: mergedSettings,
      };
      const json = await menuApi.updateMenu(id, payload);
      const updated = json?.data;
      if (updated) {
        setActiveMenu(updated);
        applyMenuData(updated);
        pushToast({ title: t("tenantSettings.toast.saved"), variant: "success" });
      }
    } catch (e2) {
      setError(e2?.message || t("tenantSettings.toast.error"));
      pushToast({ title: t("tenantSettings.toast.error"), message: e2?.message, variant: "danger" });
    } finally {
      setSaving(false);
    }
  }

  if (!hydrated || loading) {
    return (
      <div className="text-sm text-zinc-600">{t("tenantSettings.loading")}</div>
    );
  }

  if (!activeMenu?.id) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900">{t("tenantSettings.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600">
            {t("tenantSettings.subtitle")}
          </p>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          <p className="font-semibold text-indigo-950">{t("tenantSettings.mallPolicies")}</p>
          <p className="mt-1 text-indigo-800">{t("tenantSettings.mallPoliciesBody")}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold text-amber-950">{t("tenantSettings.templateStyle")}</p>
          <p className="mt-1 text-amber-800">{t("tenantSettings.templateLocked")}</p>
        </div>
        {searchParams.get("templateLocked") === "1" ? (
          <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
            {t("tenantSettings.appearanceRedirect")}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,_0.9fr)_22rem] xl:grid-cols-[minmax(0,_0.85fr)_24rem]">
        <form onSubmit={onSubmit} className="min-w-0 max-w-xl space-y-6">
          {/* Identity Section */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{t("tenantSettings.brandInfo")}</h2>
            <FloatingInput id="menu-name" label={t("tenantSettings.brandName")} value={name} onChange={(e) => setName(e.target.value)} required />
            <FloatingInput
              id="menu-slug"
              label={t("tenantSettings.urlSlug")}
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              placeholder="my-restaurant"
            />
            {publicMenuUrl ? (
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm">
                <div className="text-xs font-semibold text-zinc-500">{t("tenantSettings.publicLink")}</div>
                <a
                  href={publicMenuUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block break-all text-zinc-900 underline decoration-zinc-300 underline-offset-2"
                >
                  {publicMenuUrl}
                </a>
              </div>
            ) : null}
            {/* Description Textarea */}
            <div className="relative">
              <textarea
                id="menu-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder=" "
                rows={2}
                className={cn(
                  "peer w-full rounded-xl border border-zinc-200 bg-white px-3 pt-5 pb-2 text-sm text-zinc-900 shadow-sm outline-none transition resize-none",
                  "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
                )}
              />
              <label
                htmlFor="menu-desc"
                className={cn(
                  "pointer-events-none absolute top-3 text-sm text-zinc-500 transition-all duration-200",
                  "left-3 origin-left rtl:left-auto rtl:right-3 rtl:origin-right",
                  "peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100",
                  "peer-focus:-translate-y-2 peer-focus:scale-90 peer-focus:text-zinc-700",
                  description ? "-translate-y-2 scale-90 text-zinc-700" : ""
                )}
              >
                {t("tenantSettings.description")}
              </label>
            </div>
          </div>

          {/* Logo & Cover Upload */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{t("tenantSettings.logosBanners")}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Logo Field */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500">{t("tenantSettings.brandLogo")}</label>
                <div className="flex items-center gap-3 p-3 border border-zinc-200 rounded-xl bg-zinc-50">
                  <div className="relative w-14 h-14 rounded-xl border border-zinc-200 bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                    {logo ? (
                      <AssetImage storedRef={logo} alt="Logo" className="w-full h-full object-contain" />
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
                      id="tenant-logo-input"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                      disabled={uploadingLogo}
                    />
                    <button
                      type="button"
                      onClick={() => document.getElementById("tenant-logo-input").click()}
                      disabled={uploadingLogo}
                      className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg shadow-sm transition active:scale-[0.98] disabled:opacity-50 hover:cursor-pointer"
                    >
                      {uploadingLogo ? t("tenantSettings.loading") : t("tenantSettings.selectLogo")}
                    </button>
                    <p className="mt-1 text-[9px] text-zinc-400">{t("tenantSettings.uploadHint")}</p>
                  </div>
                </div>
              </div>

              {/* Cover Field */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-zinc-500">{t("tenantSettings.coverBanner")}</label>
                <div className="flex items-center gap-3 p-3 border border-zinc-200 rounded-xl bg-zinc-50">
                  <div className="relative w-20 h-14 rounded-xl border border-zinc-200 bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                    {cover ? (
                      <AssetImage storedRef={cover} alt="Cover" className="w-full h-full object-cover" />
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
                      id="tenant-cover-input"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                      disabled={uploadingCover}
                    />
                    <button
                      type="button"
                      onClick={() => document.getElementById("tenant-cover-input").click()}
                      disabled={uploadingCover}
                      className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg shadow-sm transition active:scale-[0.98] disabled:opacity-50 hover:cursor-pointer"
                    >
                      {uploadingCover ? t("tenantSettings.loading") : t("tenantSettings.selectCover")}
                    </button>
                    <p className="mt-1 text-[9px] text-zinc-400">{t("tenantSettings.uploadHint")}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contacts & Socials */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{t("tenantSettings.contactsSocials")}</h2>
            <FloatingInput id="menu-phone" label={t("tenantSettings.phone")} value={phone} onChange={(e) => setPhone(e.target.value)} />
            <FloatingInput id="menu-whatsapp" label={t("tenantSettings.whatsapp")} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
            <FloatingInput id="menu-instagram" label={t("tenantSettings.instagram")} value={instagram} onChange={(e) => setInstagram(e.target.value)} />
            <FloatingInput id="menu-website" label={t("tenantSettings.website")} value={website} onChange={(e) => setWebsite(e.target.value)} />
            <FloatingInput id="menu-google-map" label={t("tenantSettings.googleMaps")} value={googleMapLink} onChange={(e) => setGoogleMapLink(e.target.value)} />
          </div>

          {/* Open / closed */}
          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-zinc-900">{t("restaurant.open.settingsTitle")}</h2>
                <p className="mt-1 text-xs text-zinc-600">{t("restaurant.open.settingsDesc")}</p>
              </div>
              <Switch
                checked={acceptingOrders}
                onChange={setAcceptingOrders}
                label={t("restaurant.open.toggleAria")}
              />
            </div>
            <p className={acceptingOrders ? "text-xs font-medium text-emerald-700" : "text-xs font-medium text-amber-800"}>
              {acceptingOrders ? t("restaurant.open.openLabel") : t("restaurant.open.closedLabel")}
            </p>
          </div>

          {/* Operating Hours */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">{t("tenantSettings.operatingHours")}</h2>
            <div className="space-y-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
              {operatingHours.map((h, idx) => (
                <div key={h.day} className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/50 pb-2.5 last:border-0 last:pb-0">
                  <span className="text-xs font-bold capitalize text-zinc-700 w-20">{h.day}</span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs text-zinc-600">
                      <input
                        type="checkbox"
                        checked={h.closed}
                        onChange={(e) => handleHoursChange(idx, "closed", e.target.checked)}
                        className="rounded border-zinc-300 text-zinc-900 focus:ring-zinc-950"
                      />
                      <span>{t("tenantSettings.closed")}</span>
                    </label>
                    {!h.closed && (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={h.open}
                          onChange={(e) => handleHoursChange(idx, "open", e.target.value)}
                          placeholder="09:00"
                          className="w-16 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-center text-xs outline-none"
                        />
                        <span className="text-zinc-400">{t("tenantSettings.to")}</span>
                        <input
                          type="text"
                          value={h.close}
                          onChange={(e) => handleHoursChange(idx, "close", e.target.value)}
                          placeholder="22:00"
                          className="w-16 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-center text-xs outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <OrderPaymentTimingSetting
            value={baseSettings.order_payment_timing}
            onChange={(order_payment_timing) =>
              setBaseSettings(normalizeMenuSettings({ ...baseSettings, order_payment_timing }))
            }
          />

          <SelectField label={t("settings.orderingMode")} value={mode} onChange={(e) => setMode(e.target.value)}>
            {MODE_IDS.map((mid) => (
              <option key={mid} value={mid}>
                {t(`settings.mode.${mid}`)}
              </option>
            ))}
          </SelectField>
          <p className="text-xs text-zinc-500">{t(`settings.mode.${mode}.desc`)}</p>
          <p className="text-xs text-zinc-500">{t("settings.menuVisibilityHint")}</p>

          <FulfillmentMethodsPanel
            fulfillmentMethods={baseSettings.fulfillment_methods}
            deliverySettings={deliverySettings}
            onFulfillmentChange={(fulfillment_methods) =>
              setBaseSettings(normalizeMenuSettings({ ...baseSettings, fulfillment_methods }))
            }
            onDeliveryChange={(delivery) => {
              setDeliverySettings(delivery);
              setBaseSettings((prev) =>
                normalizeMenuSettings({
                  ...prev,
                  delivery,
                  fulfillment_methods: normalizeFulfillmentMethods(
                    { ...prev.fulfillment_methods, delivery: delivery.enabled },
                    { deliveryEnabled: delivery.enabled },
                  ),
                }),
              );
            }}
          />

          {normalizeFulfillmentMethods(baseSettings.fulfillment_methods, {
            deliveryEnabled: deliverySettings.enabled,
          }).delivery ? (
            <DeliveryZonesPanel
              embedded
              value={deliverySettings}
              onChange={(delivery) => {
                setDeliverySettings(delivery);
                setBaseSettings((prev) =>
                  normalizeMenuSettings({
                    ...prev,
                    delivery,
                    fulfillment_methods: normalizeFulfillmentMethods(
                      { ...prev.fulfillment_methods, delivery: delivery.enabled },
                      { deliveryEnabled: delivery.enabled },
                    ),
                  }),
                );
              }}
            />
          ) : null}

          <MenuLanguagesSetting
            value={baseSettings.languages}
            onChange={(languages) => setBaseSettings((prev) => normalizeMenuSettings({ ...prev, languages }))}
            menuId={activeMenu?.id}
            catalog={translationCatalog}
            onFullMenuTranslated={applyFullMenuTranslation}
            editorBasePath="/tenant-dashboard/menu/editor"
          />

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" loading={saving} disabled={saving || !name.trim()}>
              {t("tenantSettings.saveBtn")}
            </Button>
            <Button type="button" variant="secondary" onClick={() => loadMenu()} disabled={saving}>
              {t("tenantSettings.reloadBtn")}
            </Button>
          </div>
        </form>

        <div className="rounded-2xl border border-zinc-200/70 bg-white p-3 shadow-soft md:sticky md:top-24 md:self-start">
          <div className="mb-2 text-xs font-semibold text-zinc-500">{t("tenantSettings.livePreview")}</div>
          {previewSettings.languages?.enabled?.length > 1 ? (
            <div className="mb-3 space-y-2">
              <div className="text-[11px] font-medium text-zinc-500">{t("menuLanguages.previewLanguage")}</div>
              <LocaleContentTabs
                enabledLocales={previewSettings.languages.enabled}
                activeLocale={previewLocale}
                primaryLocale={previewSettings.languages.primary}
                onChange={setPreviewLocale}
              />
            </div>
          ) : null}
          <div className="mx-auto w-[min(100%,360px)] rounded-[2.7rem] border-[12px] border-zinc-800 bg-zinc-800 p-1.5 shadow-2xl">
            <div className="h-[680px] overflow-y-auto overflow-x-hidden rounded-[1.8rem] bg-white [scrollbar-gutter:stable]">
              {previewData ? (
                <MenuRenderer
                  data={previewData}
                  previewMallSlug={activeMall?.slug || ""}
                  previewSettings={previewSettings}
                  draftSettingsOnly
                  hideChrome
                  previewMode
                />
              ) : loading ? (
                <div className="p-4 text-sm text-zinc-600">{t("tenantSettings.loadingPreview")}</div>
              ) : error ? (
                <div className="p-4 text-sm text-red-700">{t("tenantSettings.errorPreview")}</div>
              ) : (
                <div className="p-4 text-sm text-zinc-600">{t("tenantSettings.noItems")}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
