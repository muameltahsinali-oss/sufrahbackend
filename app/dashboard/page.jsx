"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../store/menuContext";
import { Button } from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { FloatingInput } from "../../components/ui/FloatingInput";
import { Modal } from "../../components/ui/Modal";
import { Skeleton } from "../../components/ui/Skeleton";
import { cn } from "../../components/ui/cn";
import { useToastStore } from "../../components/ui/toastStore";
import MenuRenderer from "../../components/menu/MenuRenderer";
import { menuApi } from "../../features/menu/menu.api";
import { useUserPlanStore } from "../../store/userPlanStore";
import { canCreateMenu, isTemplateAllowed } from "../../lib/permissions";
import UpgradeModal from "../../components/saas/UpgradeModal";
import { useI18n } from "../../lib/i18n/useI18n";
import { useDashboardUxStore } from "../../store/dashboardUxStore";
import BasicProgressCard from "../../components/dashboard/BasicProgressCard";
import { createDemoMenu } from "../../features/menu/createDemoMenu";
import { getAuthUser } from "../../lib/authSession";
import { isAuthenticated } from "../../lib/auth";

const DEMO_DISMISSED_KEY = "safrah_demo_dismissed_v1";
const TEMPLATE_IDS = ["minimal", "modern", "luxury", "classic", "street-food", "coffee", "coffee-premium", "space"];
const DEMO_TIP_KEYS = [
  "dash.home.demo.tip0",
  "dash.home.demo.tip1",
  "dash.home.demo.tip2",
  "dash.home.demo.tip3",
];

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
      items: [],
    });
  }

  for (const item of items) {
    const categoryId = String(item?.category_id ?? "");
    if (!grouped.has(categoryId)) continue;
    grouped.get(categoryId).items.push({
      id: item.id,
      name: String(item?.name ?? ""),
      price: item?.price,
      image: item?.image ?? null,
      available: Boolean(item?.available),
      option_groups: Array.isArray(item?.option_groups) ? item.option_groups : [],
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

function isDemoDismissed() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DEMO_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function setDemoDismissed(value) {
  if (typeof window === "undefined") return;
  try {
    if (value) window.localStorage.setItem(DEMO_DISMISSED_KEY, "1");
    else window.localStorage.removeItem(DEMO_DISMISSED_KEY);
  } catch {
    // ignore
  }
}

function SelectField({ value, onChange, label, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className={cn(
          "h-12 w-full appearance-none rounded-xl border border-zinc-200 bg-white px-3 pt-4 text-sm text-zinc-900 shadow-sm outline-none transition",
          "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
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

function StatPill({ label, value }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/70 bg-white px-3 py-1 text-xs text-zinc-700">
      <span className="text-zinc-500">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

export default function DashboardHomePage() {
  const router = useRouter();
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);

  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);
  const uxMode = useDashboardUxStore((s) => s.mode);
  const hydrateUx = useDashboardUxStore((s) => s.hydrate);
  const onboardingByUser = useDashboardUxStore((s) => s.onboardingByUser);

  const [menus, setMenus] = useState([]);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [isProvisioningDemo, setIsProvisioningDemo] = useState(false);
  const [demoTipIndex, setDemoTipIndex] = useState(0);
  const [authUserId, setAuthUserId] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editPreviewData, setEditPreviewData] = useState(null);
  const [editPreviewLoading, setEditPreviewLoading] = useState(false);
  const editPreviewReqRef = useRef(0);
  const [draft, setDraft] = useState({
    id: null,
    name: "",
    slug: "",
    template: "",
    mode: "online",
  });

  const sortedMenus = useMemo(() => {
    return [...menus].sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
  }, [menus]);
  const onboardingEntry = authUserId ? onboardingByUser?.[authUserId]?.entryChosen : null;
  const templateSelectOptions = useMemo(() => {
    let opts = TEMPLATE_IDS.filter((tid) => isTemplateAllowed(planUser, tid));
    if (!opts.length) opts = [...TEMPLATE_IDS];
    const cur = String(draft.template || "");
    if (cur && !opts.includes(cur)) opts = [cur, ...opts];
    return opts;
  }, [planUser, draft.template]);

  useEffect(() => {
    if (!isProvisioningDemo) return;
    const id = window.setInterval(() => {
      setDemoTipIndex((prev) => (prev + 1) % DEMO_TIP_KEYS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [isProvisioningDemo]);

  useEffect(() => {
    const cachedUser = getAuthUser();
    if (cachedUser?.id) setAuthUserId(String(cachedUser.id));
  }, [t]);

  const fetchMenus = useCallback(async () => {
    if (!isAuthenticated()) {
      setLoading(false);
      setIsProvisioningDemo(false);
      return;
    }
    setError("");
    setLoading(true);
    setIsProvisioningDemo(true);
    setDemoTipIndex(0);
    try {
      const json = await menuApi.listMenus();
      const listedMenus = json?.data ?? [];
      if (listedMenus.length > 0) {
        setIsProvisioningDemo(false);
        setMenus(listedMenus);
        return;
      }
      setIsProvisioningDemo(false);
      setMenus([]);
    } catch (e) {
      setIsProvisioningDemo(false);
      setError(e?.message || t("common.err.loadMenus"));
    } finally {
      setIsProvisioningDemo(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  useEffect(() => {
    hydrateUx();
  }, [hydrateUx]);

  useEffect(() => {
    fetchMenus();
  }, [fetchMenus]);

  function assertCanCreateMenu() {
    const r = canCreateMenu(planUser, sortedMenus.length);
    if (!r.allowed) {
      setUpgradeOpen(true);
      return false;
    }
    return true;
  }

  function openDashboardFor(menu) {
    setActiveMenu(menu);
    pushToast({ title: t("dash.home.opened"), message: menu?.name || t("common.menu"), variant: "success" });
    router.push("/dashboard/menu");
  }

  async function onDelete(menu) {
    setDraft((d) => ({ ...d, id: menu.id, name: menu.name || "" }));
    setEditOpen(false);
    setCreateOpen(false);
    setConfirmDeleteOpen(true);
    setBusyId(menu.id);
    setError("");
    try {
      if (menu?.settings?.isDemo) setDemoDismissed(true);
      await menuApi.deleteMenu(menu.id);
      setMenus((cur) => cur.filter((m) => String(m.id) !== String(menu.id)));
      pushToast({ title: t("dash.home.deleted"), message: menu?.name || t("common.menu"), variant: "success" });
    } catch (e) {
      setError(e?.message || t("dash.home.errDeleteMenu"));
      pushToast({ title: t("dash.home.deleteFailed"), message: e?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setBusyId(null);
      setConfirmDeleteOpen(false);
    }
  }

  async function resetDemo(menu) {
    setBusyId(`reset-${menu.id}`);
    setError("");
    try {
      setDemoDismissed(false);
      await menuApi.deleteMenu(menu.id);
      const recreated = await createDemoMenu(planUser);
      setMenus((cur) => [recreated, ...cur.filter((m) => String(m.id) !== String(menu.id))]);
      setActiveMenu(recreated);
      pushToast({
        title: "Demo reset",
        message: "Your fresh demo menu is ready.",
        variant: "success",
      });
      router.push("/dashboard/menu");
    } catch (e) {
      setError(e?.message || t("dash.home.tryAgain"));
      pushToast({ title: t("dash.home.saveFailed"), message: e?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setBusyId(null);
    }
  }

  function startCreate() {
    if (!assertCanCreateMenu()) return;
    setDraft({ id: null, name: "", slug: "", template: templateSelectOptions[0] || "minimal", mode: "online" });
    setCreateOpen(true);
  }

  function goCreateWizard() {
    if (!assertCanCreateMenu()) return;
    router.push("/dashboard/create");
  }

  function startEdit(menu) {
    setDraft({
      id: menu.id,
      name: menu.name || "",
      slug: menu.slug || "",
      template: menu.template || "",
      mode: menu.mode || "online",
    });
    setEditPreviewData({ menu, categories: [] });
    setEditOpen(true);
    void loadEditPreview(menu);
  }

  const loadEditPreview = useCallback(async (menu) => {
    const id = menu?.id;
    if (!id) return;
    const reqId = editPreviewReqRef.current + 1;
    editPreviewReqRef.current = reqId;
    setEditPreviewLoading(true);
    try {
      const [menuJson, categoriesRes, itemsRes] = await Promise.all([
        menuApi.getMenu(id),
        menuApi.getCategories(id),
        menuApi.getItems(id),
      ]);
      if (editPreviewReqRef.current !== reqId) return;
      const base = menuJson?.data || menu;
      setEditPreviewData(buildPreviewDataFromAuthMenu(base, categoriesRes, itemsRes));
    } catch {
      if (editPreviewReqRef.current !== reqId) return;
      setEditPreviewData((cur) => cur || { menu, categories: [] });
    } finally {
      if (editPreviewReqRef.current !== reqId) return;
      setEditPreviewLoading(false);
    }
  }, []);

  const liveEditPreviewData = useMemo(() => {
    if (!editPreviewData?.menu) return null;
    return {
      ...editPreviewData,
      menu: {
        ...editPreviewData.menu,
        name: draft.name || editPreviewData.menu.name,
        slug: draft.slug || editPreviewData.menu.slug,
        template: draft.template || editPreviewData.menu.template,
        mode: draft.mode || editPreviewData.menu.mode,
      },
    };
  }, [draft.mode, draft.name, draft.slug, draft.template, editPreviewData]);

  async function submitCreate(e) {
    e.preventDefault();
    if (!assertCanCreateMenu()) return;
    setError("");
    setBusyId("create");
    try {
      if (!isTemplateAllowed(planUser, draft.template)) {
        setUpgradeOpen(true);
        return;
      }
      const payload = {
        name: draft.name.trim(),
        slug: draft.slug.trim() || undefined,
        template: draft.template.trim() || null,
        mode: draft.mode,
      };
      const json = await menuApi.createMenu(payload);
      const created = json?.data;
      if (created) {
        setMenus((cur) => [created, ...cur]);
        pushToast({ title: t("dash.home.menuCreated"), message: created?.name || t("dash.home.saved"), variant: "success" });
      }
      setCreateOpen(false);
    } catch (e2) {
      setError(e2?.message || t("dash.home.errCreateMenu"));
      pushToast({ title: t("dash.home.createFailed"), message: e2?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setBusyId(null);
    }
  }

  async function submitEdit(e) {
    e.preventDefault();
    setError("");
    setBusyId(draft.id);
    try {
      if (!isTemplateAllowed(planUser, draft.template)) {
        setUpgradeOpen(true);
        return;
      }
      const payload = {
        name: draft.name.trim(),
        slug: draft.slug.trim() || null, // allow auto-regenerate if blank
        template: draft.template.trim() || null,
        mode: draft.mode,
      };
      const json = await menuApi.updateMenu(draft.id, payload);
      const updated = json?.data;
      if (updated) {
        setMenus((cur) => cur.map((m) => (String(m.id) === String(updated.id) ? updated : m)));
        pushToast({ title: t("dash.home.saved"), message: updated?.name || t("settings.toast.saved"), variant: "success" });
      }
      setEditOpen(false);
    } catch (e2) {
      setError(e2?.message || t("dash.home.errUpdateMenu"));
      pushToast({ title: t("dash.home.saveFailed"), message: e2?.message || t("dash.home.tryAgain"), variant: "danger" });
    } finally {
      setBusyId(null);
    }
  }

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight text-zinc-900">{t("dash.home.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600">
            {t("dash.home.subtitle")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" onClick={fetchMenus} disabled={loading} className="min-h-11">
            {t("common.refresh")}
          </Button>
          <Button type="button" onClick={startCreate} disabled={loading} className="min-h-11">
            {t("dash.nav.createMenu")}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {uxMode === "basic" ? <BasicProgressCard /> : null}
      {isProvisioningDemo && onboardingEntry === "ai" ? (
        <Card className="overflow-hidden border-zinc-200/80">
          <CardContent className="p-0">
            <div className="relative overflow-hidden rounded-2xl border border-zinc-200/70 bg-white px-5 py-5 sm:px-6">
              <div className="pointer-events-none absolute -right-16 -top-16 h-36 w-36 rounded-full bg-emerald-500/10 blur-3xl" />
              <div className="relative flex flex-col gap-3">
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-700">
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden />
                  {t("dash.home.demo.badge")}
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin text-zinc-700" fill="none" aria-hidden="true">
                      <path d="M12 4a8 8 0 1 1-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">{t("dash.home.demo.title")}</h2>
                    <p className="mt-1 text-sm text-zinc-600">{t("dash.home.demo.desc")}</p>
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
                  {t(DEMO_TIP_KEYS[demoTipIndex])}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {loading && !isProvisioningDemo ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      ) : null}

      {!loading && sortedMenus.length === 0 ? (
        <Card className="overflow-hidden">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-zinc-100 to-white" />
            <div className="relative p-6 sm:p-8">
              <div className="max-w-xl">
                <div className="text-sm font-semibold text-zinc-900">{t("dash.home.welcome")}</div>
                <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">
                  {t("dash.home.welcome.sub")}
                </div>
                <div className="mt-2 text-sm text-zinc-600">
                  {t("dash.home.welcome.desc")}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button onClick={goCreateWizard}>
                    {onboardingEntry === "ai" ? t("home.onboarding.ctaSecondary") : t("home.onboarding.cta")}
                  </Button>
                  <Button variant="ghost" onClick={startCreate}>
                    {t("dash.home.quickCreate")}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {!loading && sortedMenus.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <button
            type="button"
            onClick={goCreateWizard}
            className="group rounded-2xl border border-dashed border-zinc-300 bg-white p-5 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-zinc-900">{t("dash.home.card.create")}</div>
                <div className="mt-1 text-sm text-zinc-600">{t("dash.home.card.createSub")}</div>
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-zinc-900 text-white transition group-hover:scale-[1.03]">
                +
              </div>
            </div>
            <div className="mt-4 text-xs text-zinc-500">{t("common.recommended")}</div>
          </button>

          {sortedMenus.map((m) => (
            <Card key={m.id} className="group overflow-hidden">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-base font-semibold text-zinc-900">{m.name}</div>
                    <div className="mt-1 truncate text-sm text-zinc-600">
                      /{m.slug || "—"}
                    </div>
                  </div>
                  <div className="grid h-10 w-10 place-items-center rounded-2xl bg-zinc-900 text-white shadow-sm transition group-hover:scale-[1.03]">
                    M
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <StatPill label={t("common.orders")} value={Number(m.orders_count ?? 0)} />
                  <StatPill label={t("common.mode")} value={m.mode || "online"} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="secondary" onClick={() => openDashboardFor(m)} disabled={busyId === m.id}>
                    {t("common.open")}
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => startEdit(m)} disabled={busyId === m.id} data-tour="menu-edit">
                    {t("common.edit")}
                  </Button>
                  {m?.settings?.isDemo ? (
                    <Button type="button" variant="ghost" onClick={() => resetDemo(m)} disabled={busyId === `reset-${m.id}`}>
                      Reset demo
                    </Button>
                  ) : null}
                  <Button type="button" variant="danger" onClick={() => {
                    setDraft({
                      id: m.id,
                      name: m.name || "",
                      slug: m.slug || "",
                      template: m.template || "",
                      mode: m.mode || "online",
                    });
                    setConfirmDeleteOpen(true);
                  }} disabled={busyId === m.id}>
                    {m?.settings?.isDemo ? "Delete demo" : t("common.delete")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}

      <Modal
        title={t("dash.home.quickCreateTitle")}
        description={t("dash.home.quickCreateDesc")}
        open={createOpen}
        onClose={() => {
          if (busyId) return;
          setCreateOpen(false);
        }}
      >
        <form onSubmit={submitCreate} className="space-y-3">
          <FloatingInput
            id="menu-name"
            label={t("dash.home.menuName")}
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          />
          <FloatingInput
            id="menu-slug"
            label={t("dash.home.slugOptional")}
            value={draft.slug}
            onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              label={t("dash.home.templateOptional")}
              value={draft.template}
              onChange={(e) => setDraft((d) => ({ ...d, template: e.target.value }))}
            >
              {templateSelectOptions.map((tid) => (
                <option key={tid} value={tid}>
                  {t(`settings.template.${tid}`)}
                </option>
              ))}
            </SelectField>
            <SelectField label={t("common.mode")} value={draft.mode} onChange={(e) => setDraft((d) => ({ ...d, mode: e.target.value }))}>
              <option value="online">{t("dash.home.mode.online")}</option>
              <option value="internal">{t("dash.home.mode.internal")}</option>
              <option value="both">{t("dash.home.mode.both")}</option>
            </SelectField>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="submit" loading={busyId === "create"} disabled={busyId === "create" || !draft.name.trim()}>
              {t("common.create")}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)} disabled={busyId === "create"}>
              {t("common.cancel")}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        title={t("dash.home.editMenu")}
        className="max-w-[min(1180px,calc(100%-1rem))]"
        open={editOpen}
        onClose={() => {
          if (busyId) return;
          setEditOpen(false);
        }}
      >
        <div className="grid gap-5 md:grid-cols-[minmax(0,_1fr)_24rem] xl:grid-cols-[minmax(0,_1fr)_26rem]">
          <form onSubmit={submitEdit} className="min-w-0 max-w-none space-y-4">
            <FloatingInput
              id="edit-name"
              label={t("common.name")}
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            />
            <FloatingInput
              id="edit-slug"
              label={t("dash.home.slugAuto")}
              value={draft.slug}
              onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectField
                label={t("dash.nav.templates")}
                value={draft.template}
                onChange={(e) => setDraft((d) => ({ ...d, template: e.target.value }))}
              >
                {templateSelectOptions.map((tid) => (
                  <option key={tid} value={tid}>
                    {t(`settings.template.${tid}`)}
                  </option>
                ))}
              </SelectField>
              <SelectField label={t("common.mode")} value={draft.mode} onChange={(e) => setDraft((d) => ({ ...d, mode: e.target.value }))}>
                <option value="online">{t("dash.home.mode.online")}</option>
                <option value="internal">{t("dash.home.mode.internal")}</option>
                <option value="both">{t("dash.home.mode.both")}</option>
              </SelectField>
            </div>

            <div className="flex gap-2">
              <Button type="submit" loading={busyId === draft.id} disabled={!draft.name.trim() || busyId === draft.id}>
                {t("common.save")}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setEditOpen(false)} disabled={busyId === draft.id}>
                {t("common.cancel")}
              </Button>
            </div>
          </form>

          <div className="rounded-2xl border border-zinc-200/70 bg-white p-3 shadow-soft md:sticky md:top-24 md:self-start">
            <div className="mb-2 text-xs font-semibold text-zinc-500">{t("preview.title")}</div>
            <div className="mx-auto w-[min(100%,360px)] rounded-[2.7rem] border-[12px] border-zinc-800 bg-zinc-800 p-1.5 shadow-2xl">
              <div className="h-[680px] overflow-y-auto overflow-x-hidden overscroll-contain rounded-[1.8rem] bg-white [scrollbar-gutter:stable]">
                {editPreviewLoading ? (
                  <div className="space-y-3 p-4">
                    <Skeleton className="h-24" />
                    <Skeleton className="h-16" />
                    <Skeleton className="h-16" />
                  </div>
                ) : liveEditPreviewData ? (
                  <MenuRenderer
                    data={liveEditPreviewData}
                    previewTemplate={draft.template}
                    previewSettings={liveEditPreviewData?.menu?.settings}
                    draftSettingsOnly
                    hideChrome
                  />
                ) : (
                  <div className="p-4 text-sm text-zinc-600">{t("preview.loading")}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        title={t("dash.home.deleteTitle")}
        description={t("dash.home.deleteDesc")}
        open={confirmDeleteOpen}
        onClose={() => {
          if (busyId) return;
          setConfirmDeleteOpen(false);
        }}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200/70 bg-white px-4 py-3 text-sm text-zinc-700">
            {t("dash.home.deleting")} <span className="font-semibold">{draft.name || t("common.menu")}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="danger"
              loading={busyId === draft.id}
              disabled={!draft.id || busyId === draft.id}
              onClick={() => onDelete({ id: draft.id, name: draft.name })}
            >
              {t("common.delete")}
            </Button>
            <Button variant="ghost" disabled={busyId === draft.id} onClick={() => setConfirmDeleteOpen(false)}>
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      </Modal>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        title={t("dash.home.upgradeTitle")}
        description={t("dash.home.upgradeDesc")}
        benefits={[t("dash.home.upgradeB0"), t("dash.home.upgradeB1"), t("dash.home.upgradeB2")]}
        ctaPlan="pro"
      />
    </div>
  );
}

