"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../store/menuContext";
import { useUserPlanStore } from "../../../store/userPlanStore";
import { menuApi } from "../../../features/menu/menu.api";
import { Button } from "../../ui/Button";
import { FloatingInput } from "../../ui/FloatingInput";
import { cn } from "../../ui/cn";
import { useToastStore } from "../../ui/toastStore";
import MenuSettingsPreview from "../MenuSettingsPreview";
import AppErrorBoundary from "../../observability/AppErrorBoundary";
import { isTemplateAllowed, PLAN_LIMITS } from "../../../lib/permissions";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { useI18n } from "../../../lib/i18n/useI18n";
import MenuLanguagesSetting from "../MenuLanguagesSetting";
import LocaleContentTabs from "../LocaleContentTabs";
import DeliveryZonesPanel from "../DeliveryZonesPanel";
import FulfillmentMethodsPanel from "../FulfillmentMethodsPanel";
import OrderPaymentTimingSetting from "../OrderPaymentTimingSetting";
import { useLocaleStore } from "../../../store/localeStore";
import { listPublishedTemplateIds } from "../../../templates/registry";
import { TEMPLATES_PAGE_ENABLED } from "../../../lib/dashboard/temporaryFeatureFlags";
import { normalizeFulfillmentMethods } from "../../../lib/menu/fulfillmentMethods";
import ResellerCollaboratorPanel from "../ResellerCollaboratorPanel";

const TEMPLATE_IDS = listPublishedTemplateIds();

const MODE_IDS = /** @type {const} */ (["online", "internal", "both"]);

function buildPreviewDataFromAuthMenu(menu, categoriesRes, itemsRes) {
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

  return {
    menu: {
      id: baseMenu.id,
      name: String(baseMenu?.name ?? ""),
      slug: String(baseMenu?.slug ?? ""),
      phone: baseMenu?.phone ?? null,
      whatsapp: baseMenu?.whatsapp ?? null,
      template: baseMenu?.template ?? null,
      mode: baseMenu?.mode ?? null,
      settings: baseMenu?.settings ?? {},
      created_at: baseMenu?.created_at ?? null,
    },
    categories: Array.from(grouped.values()),
  };
}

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

/**
 * @param {{ fallbackHref?: string, templatesHref?: string | null, variant?: 'owner' | 'reseller' }} props
 */
export default function MenuSettingsWorkspace({
  fallbackHref = "/dashboard",
  templatesHref = "/dashboard/templates",
  variant = "owner",
}) {
  const isReseller = variant === "reseller";
  const router = useRouter();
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
  const [template, setTemplate] = useState("fast-food-modern");
  const [mode, setMode] = useState("online");
  const [googleMapLink, setGoogleMapLink] = useState("");
  const [baseSettings, setBaseSettings] = useState(() => normalizeMenuSettings({}));
  const [previewData, setPreviewData] = useState(null);
  const loadRequestRef = useRef(0);

  useEffect(() => {
    if (!isReseller) hydrate();
  }, [hydrate, isReseller]);

  useEffect(() => {
    if (!isReseller) hydratePlan();
  }, [hydratePlan, isReseller]);

  useEffect(() => {
    if (isReseller) return;
    if (hydrated && !activeMenu?.id) router.replace(fallbackHref);
  }, [hydrated, activeMenu, router, fallbackHref, isReseller]);

  const applyMenuData = useCallback((m) => {
    if (!m) return;
    setName(String(m.name ?? ""));
    setSlug(String(m.slug ?? ""));
    setPhone(String(m.phone ?? ""));
    setWhatsapp(String(m.whatsapp ?? ""));
    setTemplate(String(m.template || "fast-food-modern"));
    setMode(String(m.mode || "online"));
    const normalized = normalizeMenuSettings(m.settings && typeof m.settings === "object" ? m.settings : {});
    setBaseSettings(normalized);
    setGoogleMapLink(normalized.googleMapLink || "");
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
        const [categoriesRes, itemsRes] = await Promise.all([
          menuApi.getCategories(id),
          menuApi.getItems(id),
        ]);
        if (loadRequestRef.current !== requestId) return;
        setPreviewData(buildPreviewDataFromAuthMenu(m, categoriesRes, itemsRes));
      }
    } catch (e) {
      if (loadRequestRef.current !== requestId) return;
      setError(e?.message || t("settings.err.load"));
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

  const isDraftMenu = isReseller || activeMenu?.status === "draft" || String(slug).startsWith("draft-");

  const publicMenuUrl = useMemo(() => {
    if (isDraftMenu || typeof window === "undefined" || !slug.trim()) return "";
    return `${window.location.origin}/${encodeURIComponent(slug.trim())}`;
  }, [slug, isDraftMenu]);

  const templateSelectOptions = useMemo(() => {
    if (isReseller) {
      let opts = PLAN_LIMITS.growth.templates.filter((tid) => TEMPLATE_IDS.includes(tid));
      if (!opts.length) opts = [...TEMPLATE_IDS];
      const cur = String(template || "");
      if (cur && !opts.includes(cur)) opts = [cur, ...opts];
      return opts;
    }
    let opts = TEMPLATE_IDS.filter((tid) => isTemplateAllowed(planUser, tid));
    if (!opts.length) opts = [...TEMPLATE_IDS];
    const cur = String(template || "");
    if (cur && !opts.includes(cur)) opts = [cur, ...opts];
    return opts;
  }, [planUser, template, isReseller]);

  const previewSettings = useMemo(() => normalizeMenuSettings(baseSettings), [baseSettings]);
  const previewLocale = useLocaleStore((s) => s.locale);
  const setPreviewLocale = useLocaleStore((s) => s.setLocale);

  const patchBaseSettings = useCallback((patch) => {
    setBaseSettings((prev) => normalizeMenuSettings({ ...prev, ...patch }));
  }, []);

  const showDeliveryZones = useMemo(
    () =>
      normalizeFulfillmentMethods(baseSettings.fulfillment_methods, {
        deliveryEnabled: baseSettings.delivery?.enabled,
      }).delivery,
    [baseSettings.fulfillment_methods, baseSettings.delivery?.enabled],
  );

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
        googleMapLink: isReseller ? baseSettings.googleMapLink : googleMapLink.trim(),
      });
      const payload = {
        name: name.trim(),
        phone: phone.trim() || null,
        whatsapp: whatsapp.trim() || null,
        template: template.trim() || null,
        mode,
        settings: mergedSettings,
      };
      if (!isReseller) {
        payload.slug = slug.trim() || null;
      }
      const json = await menuApi.updateMenu(id, payload);
      const updated = json?.data;
      if (updated) {
        setActiveMenu(updated);
        applyMenuData(updated);
        setBaseSettings(mergedSettings);
        setPreviewData((prev) => (prev ? { ...prev, menu: { ...prev.menu, ...updated } } : prev));
        pushToast({ title: t("dash.home.saved"), message: updated.name || t("settings.toast.saved"), variant: "success" });
      }
    } catch (e2) {
      setError(e2?.message || t("dash.home.saveFailed"));
      pushToast({ title: t("settings.toast.error"), message: e2?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setSaving(false);
    }
  }

  const waitingForContext = !isReseller && !hydrated;

  if (waitingForContext || loading) {
    return <div className="text-sm text-zinc-600">{t("settings.loading")}</div>;
  }

  if (!activeMenu?.id) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900">{t("settings.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600">
            {isReseller ? t("reseller.settings.subtitle") : t("settings.subtitle")}
          </p>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      ) : null}

      {isReseller ? (
        <div className="rounded-xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t("reseller.settings.draftHint")}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-[minmax(0,_0.9fr)_22rem] xl:grid-cols-[minmax(0,_0.85fr)_24rem]">
        <form onSubmit={onSubmit} className="min-w-0 max-w-xl space-y-3.5">
          <FloatingInput id="menu-name" label={t("settings.menuName")} value={name} onChange={(e) => setName(e.target.value)} required />

          {!isReseller ? (
            <>
              <FloatingInput
                id="menu-slug"
                label={t("settings.slugLabel")}
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                placeholder="my-restaurant"
              />
              <p className="text-xs text-zinc-500">{t("settings.slugHint")}</p>
              {publicMenuUrl ? (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm">
                  <div className="text-xs font-semibold text-zinc-500">{t("settings.publicLink")}</div>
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
            </>
          ) : null}

          <FloatingInput
            id="menu-phone"
            label={t("create.phone")}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            dir="ltr"
            inputClassName="text-end"
          />
          <FloatingInput
            id="menu-whatsapp"
            label={t("settings.whatsappLabel")}
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            dir="ltr"
            inputClassName="text-end"
          />
          <p className="text-xs text-zinc-500">{t("settings.contactHint")}</p>

          {!isReseller ? (
            <>
              <FloatingInput
                id="menu-google-map-link"
                label={t("settings.googleMapLink")}
                value={googleMapLink}
                onChange={(e) => setGoogleMapLink(e.target.value)}
                placeholder=" "
                autoComplete="off"
              />
              <p className="text-xs text-zinc-500">{t("settings.googleMapLinkHint")}</p>
            </>
          ) : null}

          <SelectField
            label={t("settings.templateLabel")}
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            disabled={activeMenu?.is_mall_restaurant}
          >
            {templateSelectOptions.map((tid) => (
              <option key={tid} value={tid}>
                {t(`settings.template.${tid}`)}
              </option>
            ))}
          </SelectField>
          {!isReseller && !activeMenu?.is_mall_restaurant && TEMPLATES_PAGE_ENABLED && templatesHref ? (
            <p className="text-xs text-zinc-600">
              <Link href={templatesHref} className="font-medium text-zinc-900 underline-offset-2 hover:underline">
                {t("settings.templateGalleryLink")}
              </Link>
            </p>
          ) : null}
          {!isReseller && activeMenu?.is_mall_restaurant ? (
            <p className="text-xs font-semibold text-amber-600">
              ⚠️ يتم تحديد القالب وإدارته بواسطة إدارة المول ولا يمكن تغييره.
            </p>
          ) : !isReseller && !isTemplateAllowed(planUser, template) ? (
            <p className="text-xs text-amber-800">{t("settings.templateWarn")}</p>
          ) : null}

          <SelectField label={t("settings.orderingMode")} value={mode} onChange={(e) => setMode(e.target.value)}>
            {MODE_IDS.map((mid) => (
              <option key={mid} value={mid}>
                {t(`settings.mode.${mid}`)}
              </option>
            ))}
          </SelectField>
          <p className="text-xs text-zinc-500">{t(`settings.mode.${mode}.desc`)}</p>
          {!isReseller ? <p className="text-xs text-zinc-500">{t("settings.menuVisibilityHint")}</p> : null}

          {!isReseller ? (
            <>
              <AppErrorBoundary
                fallback={
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    {t("settings.fulfillment.loadError")}
                  </div>
                }
              >
                <FulfillmentMethodsPanel
                  fulfillmentMethods={baseSettings.fulfillment_methods}
                  deliverySettings={baseSettings.delivery}
                  onFulfillmentChange={(fulfillment_methods) => patchBaseSettings({ fulfillment_methods })}
                  onDeliveryChange={(delivery) =>
                    setBaseSettings((prev) =>
                      normalizeMenuSettings({
                        ...prev,
                        delivery,
                        fulfillment_methods: normalizeFulfillmentMethods(
                          { ...prev.fulfillment_methods, delivery: delivery.enabled },
                          { deliveryEnabled: delivery.enabled },
                        ),
                      }),
                    )
                  }
                />

                {showDeliveryZones ? (
                  <DeliveryZonesPanel
                    embedded
                    value={baseSettings.delivery}
                    onChange={(delivery) =>
                      setBaseSettings((prev) =>
                        normalizeMenuSettings({
                          ...prev,
                          delivery,
                          fulfillment_methods: normalizeFulfillmentMethods(
                            { ...prev.fulfillment_methods, delivery: delivery.enabled },
                            { deliveryEnabled: delivery.enabled },
                          ),
                        }),
                      )
                    }
                  />
                ) : null}
              </AppErrorBoundary>

              <OrderPaymentTimingSetting
                value={baseSettings.order_payment_timing}
                onChange={(order_payment_timing) =>
                  setBaseSettings(normalizeMenuSettings({ ...baseSettings, order_payment_timing }))
                }
              />

              <div className="relative">
                <div
                  className={cn(
                    "flex h-12 w-full items-end rounded-xl border border-zinc-200 bg-zinc-50 px-3 pb-2.5 pt-4 text-sm font-medium text-zinc-900 shadow-sm",
                  )}
                >
                  {t("settings.currency.iqd")}
                </div>
                <span className="pointer-events-none absolute left-3 top-2 text-xs font-semibold text-zinc-500">
                  {t("settings.currency")}
                </span>
              </div>
              <p className="text-xs text-zinc-500">{t("settings.currencyHint")}</p>

              <MenuLanguagesSetting
                value={baseSettings.languages}
                onChange={(languages) => setBaseSettings((prev) => normalizeMenuSettings({ ...prev, languages }))}
                menuId={activeMenu?.id}
                catalog={translationCatalog}
                onFullMenuTranslated={applyFullMenuTranslation}
              />
            </>
          ) : null}

          {!isReseller && activeMenu?.id ? (
            <ResellerCollaboratorPanel menuId={activeMenu.id} />
          ) : null}

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" loading={saving} disabled={saving || !name.trim()}>
              {t("settings.save")}
            </Button>
            <Button type="button" variant="secondary" onClick={() => loadMenu()} disabled={saving}>
              {t("common.reload")}
            </Button>
          </div>
        </form>

        <div className="rounded-2xl border border-zinc-200/70 bg-white p-3 shadow-soft md:sticky md:top-24 md:self-start">
          <div className="mb-2 text-xs font-semibold text-zinc-500">{t("preview.title")}</div>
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
            <div className="h-[680px] overflow-y-auto overflow-x-hidden overscroll-contain rounded-[1.8rem] bg-white [scrollbar-gutter:stable]">
              {previewData ? (
                <MenuSettingsPreview data={previewData} previewTemplate={template} previewSettings={previewSettings} />
              ) : loading ? (
                <div className="p-4 text-sm text-zinc-600">{t("preview.loading")}</div>
              ) : error ? (
                <div className="p-4 text-sm text-red-700">{t("settings.preview.error")}</div>
              ) : (
                <div className="p-4 text-sm text-zinc-600">{t("preview.noCategories.hint")}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
