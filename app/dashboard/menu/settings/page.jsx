"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../../store/menuContext";
import { useUserPlanStore } from "../../../../store/userPlanStore";
import { menuApi } from "../../../../features/menu/menu.api";
import { Button } from "../../../../components/ui/Button";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { cn } from "../../../../components/ui/cn";
import { useToastStore } from "../../../../components/ui/toastStore";
import { isTemplateAllowed } from "../../../../lib/permissions";
import { normalizeMenuSettings } from "../../../../lib/menuSettings";
import { useI18n } from "../../../../lib/i18n/useI18n";

const TEMPLATE_IDS = ["minimal", "modern", "luxury", "classic", "street-food", "coffee", "space"];

const MODE_IDS = /** @type {const} */ (["online", "internal", "both"]);

function SelectField({ value, onChange, label, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className={cn(
          "h-12 w-full appearance-none rounded-xl border border-zinc-200 bg-white px-3 pt-4 text-sm text-zinc-900 shadow-sm outline-none transition",
          "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
          "dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-white/10",
        )}
      >
        {children}
      </select>
      <label className="pointer-events-none absolute left-3 top-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
        {label}
      </label>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
        fill="none"
        aria-hidden="true"
      >
        <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function MenuSettingsPage() {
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
  const [template, setTemplate] = useState("minimal");
  const [mode, setMode] = useState("online");
  const [currency, setCurrency] = useState(/** @type {'IQD' | 'USD'} */ ("IQD"));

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
    setTemplate(String(m.template || "minimal"));
    setMode(String(m.mode || "online"));
    const cur = normalizeMenuSettings(m.settings && typeof m.settings === "object" ? m.settings : {}).currency;
    setCurrency(cur === "USD" ? "USD" : "IQD");
  }, []);

  const loadMenu = useCallback(async () => {
    const id = activeMenu?.id;
    if (!id) return;
    setError("");
    setLoading(true);
    try {
      const json = await menuApi.getMenu(id);
      const m = json?.data;
      if (m) applyMenuData(m);
    } catch (e) {
      setError(e?.message || t("settings.err.load"));
      applyMenuData(activeMenu);
    } finally {
      setLoading(false);
    }
  }, [activeMenu, applyMenuData, t]);

  useEffect(() => {
    if (activeMenu?.id) loadMenu();
  }, [activeMenu?.id, loadMenu]);

  const publicMenuUrl = useMemo(() => {
    if (typeof window === "undefined" || !slug.trim()) return "";
    return `${window.location.origin}/${encodeURIComponent(slug.trim())}`;
  }, [slug]);

  const templateSelectOptions = useMemo(() => {
    let opts = TEMPLATE_IDS.filter((tid) => isTemplateAllowed(planUser, tid));
    if (!opts.length) opts = [...TEMPLATE_IDS];
    const cur = String(template || "");
    if (cur && !opts.includes(cur)) opts = [cur, ...opts];
    return opts;
  }, [planUser, template]);

  async function onSubmit(e) {
    e.preventDefault();
    const id = activeMenu?.id;
    if (!id) return;
    setError("");
    setSaving(true);
    try {
      const existing = await menuApi.getMenu(id);
      const prevSettings = existing?.data?.settings && typeof existing.data.settings === "object" ? existing.data.settings : {};
      const mergedSettings = normalizeMenuSettings({ ...prevSettings, currency });
      const payload = {
        name: name.trim(),
        slug: slug.trim() || null,
        phone: phone.trim() || null,
        whatsapp: whatsapp.trim() || null,
        template: template.trim() || null,
        mode,
        settings: mergedSettings,
      };
      const json = await menuApi.updateMenu(id, payload);
      const updated = json?.data;
      if (updated) {
        setActiveMenu(updated);
        applyMenuData(updated);
        pushToast({ title: t("dash.home.saved"), message: updated.name || t("settings.toast.saved"), variant: "success" });
      }
    } catch (e2) {
      setError(e2?.message || t("dash.home.saveFailed"));
      pushToast({ title: t("settings.toast.error"), message: e2?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setSaving(false);
    }
  }

  if (!hydrated || loading) {
    return (
      <div className="text-sm text-zinc-600 dark:text-zinc-400">{t("settings.loading")}</div>
    );
  }

  if (!activeMenu?.id) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{t("settings.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {t("settings.subtitle")}
          </p>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="max-w-xl space-y-4">
        <FloatingInput id="menu-name" label={t("settings.menuName")} value={name} onChange={(e) => setName(e.target.value)} required />
        <FloatingInput
          id="menu-slug"
          label={t("settings.slugLabel")}
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
          placeholder="my-restaurant"
        />
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {t("settings.slugHint")}
        </p>
        {publicMenuUrl ? (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5">
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">{t("settings.publicLink")}</div>
            <a
              href={publicMenuUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block break-all text-zinc-900 underline decoration-zinc-300 underline-offset-2 dark:text-zinc-100"
            >
              {publicMenuUrl}
            </a>
          </div>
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
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{t("settings.contactHint")}</p>

        <SelectField label={t("settings.templateLabel")} value={template} onChange={(e) => setTemplate(e.target.value)}>
          {templateSelectOptions.map((tid) => (
            <option key={tid} value={tid}>
              {t(`settings.template.${tid}`)}
            </option>
          ))}
        </SelectField>
        {!isTemplateAllowed(planUser, template) ? (
          <p className="text-xs text-amber-800 dark:text-amber-200">
            {t("settings.templateWarn")}
          </p>
        ) : null}

        <SelectField label={t("settings.orderingMode")} value={mode} onChange={(e) => setMode(e.target.value)}>
          {MODE_IDS.map((mid) => (
            <option key={mid} value={mid}>
              {t(`settings.mode.${mid}`)}
            </option>
          ))}
        </SelectField>

        <SelectField label={t("settings.currency")} value={currency} onChange={(e) => setCurrency(e.target.value === "USD" ? "USD" : "IQD")}>
          <option value="IQD">{t("settings.currency.iqd")}</option>
          <option value="USD">{t("settings.currency.usd")}</option>
        </SelectField>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {t("settings.currencyHint")}
        </p>

        <div className="flex flex-wrap gap-2 pt-2">
          <Button type="submit" loading={saving} disabled={saving || !name.trim()}>
            {t("settings.save")}
          </Button>
          <Button type="button" variant="secondary" onClick={() => loadMenu()} disabled={saving}>
            {t("common.reload")}
          </Button>
        </div>
      </form>
    </div>
  );
}
