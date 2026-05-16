"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../store/menuContext";
import { useTemplateSelectionStore } from "../../../store/templateSelectionStore";
import { useUserPlanStore } from "../../../store/userPlanStore";
import { canCreateMenu, isTemplateAllowed } from "../../../lib/permissions";
import { menuApi } from "../../../features/menu/menu.api";
import { seedDemoCatalogForMenu } from "../../../features/menu/createDemoMenu";
import UpgradeModal from "../../../components/saas/UpgradeModal";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useDashboardUxStore } from "../../../store/dashboardUxStore";
import ContextTip from "../../../components/dashboard/ContextTip";
import { getAuthUser } from "../../../lib/authSession";
import { useToastStore } from "../../../components/ui/toastStore";
import { listPublishedTemplateIds } from "../../../templates/registry";
import MenuAssetUploadField from "../../../components/dashboard/MenuAssetUploadField";
import { uploadMenuImage } from "../../../lib/api/menuAssetUpload";
import MenuPhotoAiLauncher from "../../../components/dashboard/MenuPhotoAiLauncher";

const DRAFT_KEY = "safrah_create_menu_wizard_v1";

const INITIAL_DRAFT = {
  name: "",
  phone: "",
  whatsapp: "",
  template: "",
  mode: "online",
  primaryColor: "#111827",
};

function Button({ variant = "default", className = "", ...props }) {
  const base =
    "inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 disabled:cursor-not-allowed disabled:opacity-50";
  const styles = {
    default: "bg-zinc-900 text-white hover:bg-zinc-800",
    subtle: "bg-zinc-100 text-zinc-900 hover:bg-zinc-200",
    ghost: "text-zinc-700 hover:bg-zinc-100",
  };
  return <button className={`${base} ${styles[variant] || styles.default} ${className}`} {...props} />;
}

function Input({ className = "", ...props }) {
  return (
    <input
      className={`h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none placeholder:text-zinc-400 focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10 ${className}`}
      {...props}
    />
  );
}

function ColorInput({ value, onChange, ariaLabel }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-14 cursor-pointer rounded-md border border-zinc-200 bg-white p-1"
        aria-label={ariaLabel}
      />
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="#111827" />
    </div>
  );
}

function Stepper({ steps, current }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {steps.map((s, idx) => {
        const isDone = idx < current;
        const isActive = idx === current;
        return (
          <div key={s} className="flex items-center gap-2">
            <div
              className={[
                "inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                isDone ? "bg-emerald-600 text-white" : isActive ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-700",
              ].join(" ")}
            >
              {isDone ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                idx + 1
              )}
            </div>
            <div className={["text-sm", isActive ? "font-semibold text-zinc-900" : "text-zinc-600"].join(" ")}>
              {s}
            </div>
            {idx !== steps.length - 1 ? <div className="hidden h-px w-10 bg-zinc-200 sm:block" /> : null}
          </div>
        );
      })}
    </div>
  );
}

function Slide({ stepKey, children }) {
  // key drives remount so transitions feel clean
  return (
    <div key={stepKey} className="animate-[fadeIn_.18s_ease-out]">
      {children}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

const TEMPLATE_IDS = listPublishedTemplateIds();

export default function CreateMenuWizardPage() {
  const router = useRouter();
  const { t, isAr } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const selectedFromPicker = useTemplateSelectionStore((s) => s.selectedTemplateId);
  const planUser = useUserPlanStore((s) => s.user);
  const hydratePlan = useUserPlanStore((s) => s.hydrate);
  const uxMode = useDashboardUxStore((s) => s.mode);
  const markProgress = useDashboardUxStore((s) => s.markProgress);
  const markOnboardingStepFor = useDashboardUxStore((s) => s.markOnboardingStepFor);
  const onboardingByUser = useDashboardUxStore((s) => s.onboardingByUser);

  const steps = useMemo(
    () => [t("create.step.basics"), t("create.step.template"), t("create.step.mode"), t("create.step.customize")],
    [t],
  );

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [menuCount, setMenuCount] = useState(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [savedDraft, setSavedDraft] = useState(null);
  const [firstMenuStage, setFirstMenuStage] = useState("idle");

  const [draft, setDraft] = useState(() => ({ ...INITIAL_DRAFT }));

  const [logoFile, setLogoFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState("");
  const [coverPreviewUrl, setCoverPreviewUrl] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const appliedTemplatePickerRef = useRef(false);

  function clearLogoPick() {
    setLogoPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    setLogoFile(null);
  }

  function clearCoverPick() {
    setCoverPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return "";
    });
    setCoverFile(null);
  }

  function onPickLogoFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setLogoPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setLogoFile(file);
  }

  function onPickCoverFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setCoverPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setCoverFile(file);
  }

  useEffect(() => {
    return () => {
      if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
      if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    };
  }, [logoPreviewUrl, coverPreviewUrl]);

  useEffect(() => {
    hydratePlan();
  }, [hydratePlan]);

  useEffect(() => {
    (async () => {
      try {
        const json = await menuApi.listMenus();
        setMenuCount((json?.data ?? []).length);
      } catch {
        setMenuCount(0);
      }
    })();
  }, []);

  // Detect persisted draft once and let user choose resume/new.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      setSavedDraft(parsed);
    } catch {
      // ignore
    }
  }, []);

  // Apply template chosen on /dashboard/templates when starting a fresh draft (no saved wizard state)
  useEffect(() => {
    if (appliedTemplatePickerRef.current) return;
    try {
      if (window.localStorage.getItem(DRAFT_KEY) || savedDraft) return;
    } catch {
      return;
    }
    if (!selectedFromPicker) return;
    if (!isTemplateAllowed(planUser, selectedFromPicker)) return;
    appliedTemplatePickerRef.current = true;
    setDraft((d) => ({ ...d, template: selectedFromPicker }));
    setStep(1);
  }, [selectedFromPicker, planUser, savedDraft, steps.length]);

  // Persist on change
  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ step, draft }));
    } catch {
      // ignore
    }
  }, [step, draft]);

  const canNext = useMemo(() => {
    if (step === 0) return Boolean(draft.name.trim());
    if (step === 1) return Boolean(draft.template);
    if (step === 2) return Boolean(draft.mode);
    return true;
  }, [step, draft]);

  function next() {
    if (!canNext) return;
    setError("");
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function back() {
    setError("");
    setStep((s) => Math.max(s - 1, 0));
  }

  async function submit() {
    setError("");
    const mc = menuCount ?? 0;
    const menuGate = canCreateMenu(planUser, mc);
    if (!menuGate.allowed) {
      setUpgradeOpen(true);
      return;
    }
    if (!isTemplateAllowed(planUser, draft.template)) {
      setUpgradeOpen(true);
      return;
    }
    setLoading(true);
    setFirstMenuStage("creatingMenu");
    try {
      if (draft.name.trim()) markProgress("restaurantInfo");
      if (draft.template) markProgress("templateChosen");
      const authUserId = getAuthUser()?.id;
      if (authUserId) {
        markOnboardingStepFor(authUserId, "wizardStarted", true);
      }
      const body = {
        name: draft.name.trim(),
        phone: draft.phone.trim() || null,
        whatsapp: draft.whatsapp.trim() || null,
        template: draft.template,
        mode: draft.mode,
        settings: {
          primaryColor: draft.primaryColor,
        },
      };

      const res = await menuApi.createMenu(body);
      const created = res?.data;
      if (created?.id) {
        const menuId = String(created.id);
        const branding = {};
        try {
          if (logoFile) {
            setUploadingLogo(true);
            branding.logo = await uploadMenuImage(menuId, "logo", logoFile);
          }
        } catch (e) {
          pushToast({
            title: t("create.uploadFail.title"),
            message: e?.message || t("create.uploadFail.logo"),
            variant: "danger",
          });
        } finally {
          setUploadingLogo(false);
        }
        try {
          if (coverFile) {
            setUploadingCover(true);
            branding.cover = await uploadMenuImage(menuId, "cover", coverFile);
          }
        } catch (e) {
          pushToast({
            title: t("create.uploadFail.title"),
            message: e?.message || t("create.uploadFail.cover"),
            variant: "danger",
          });
        } finally {
          setUploadingCover(false);
        }
        let nextMenu = created;
        if (Object.keys(branding).length > 0) {
          await menuApi.updateMenu(menuId, { settings: branding });
          try {
            const refreshed = await menuApi.getMenu(menuId);
            if (refreshed?.data) nextMenu = refreshed.data;
          } catch {
            // keep locally merged suggestion
          }
        }
        setActiveMenu(nextMenu);
      } else if (created) {
        setActiveMenu(created);
      }
      if (authUserId) {
        markOnboardingStepFor(authUserId, "wizardCompleted", true);
      }
      if (created?.id) {
        setFirstMenuStage("seedingDemo");
        try {
          await seedDemoCatalogForMenu(created.id);
          pushToast({
            title: t("create.demoSeeded.title"),
            message: t("create.demoSeeded.msg"),
            variant: "success",
          });
        } catch {
          pushToast({
            title: t("create.demoSeeded.failTitle"),
            message: t("create.demoSeeded.failMsg"),
            variant: "default",
          });
        }
      }
      setFirstMenuStage("finalizing");

      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }

      router.push("/dashboard/menu");
      router.refresh();
    } catch (e) {
      setError(e?.message || t("create.err.create"));
    } finally {
      setFirstMenuStage("idle");
      setLoading(false);
    }
  }

  const atMenuLimit = menuCount != null && !canCreateMenu(planUser, menuCount).allowed;
  const authUserIdKey = String(getAuthUser()?.id || "");
  const onboardingEntry = authUserIdKey ? onboardingByUser?.[authUserIdKey]?.entryChosen : null;
  const isWizardOnboarding = onboardingEntry === "wizard";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
        <p className="text-sm font-semibold text-zinc-900">{t("menu.photo.bannerTitle")}</p>
        <p className="mt-1 text-sm text-zinc-600">{t("menu.photo.bannerDesc")}</p>
        <div className="mt-3">
          <MenuPhotoAiLauncher variant="primary" />
        </div>
      </div>
      {savedDraft ? (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
          <div className="text-sm font-semibold text-zinc-900">{t("create.savedDraft.title")}</div>
          <div className="mt-1 text-sm text-zinc-600">{t("create.savedDraft.desc")}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="subtle"
              onClick={() => {
                const raw = savedDraft?.draft || {};
                const merged = { ...INITIAL_DRAFT, ...raw };
                delete merged.logoMock;
                delete merged.coverMock;
                setDraft(merged);
                clearLogoPick();
                clearCoverPick();
                if (Number.isFinite(savedDraft?.step)) {
                  setStep(Math.max(0, Math.min(steps.length - 1, Number(savedDraft.step))));
                }
                setSavedDraft(null);
              }}
            >
              {t("create.savedDraft.resume")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                try {
                  window.localStorage.removeItem(DRAFT_KEY);
                } catch {
                  // ignore
                }
                setSavedDraft(null);
                setStep(0);
              }}
            >
              {t("create.savedDraft.startNew")}
            </Button>
          </div>
        </div>
      ) : null}
      {atMenuLimit ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          {t("create.limitBanner")}{" "}
          <button type="button" className="font-semibold underline" onClick={() => router.push("/dashboard/billing")}>
            {t("create.upgradeLink")}
          </button>{" "}
          {t("create.limitSuffix")}
        </div>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold tracking-tight text-zinc-900">{t("create.title")}</h1>
          <p className="text-sm text-zinc-600">{t("create.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="subtle"
            onClick={() => {
              const ok = window.confirm(t("create.resetConfirm"));
              if (!ok) return;
              setDraft({ ...INITIAL_DRAFT });
              clearLogoPick();
              clearCoverPick();
              setStep(0);
              try {
                window.localStorage.removeItem(DRAFT_KEY);
              } catch {
                // ignore
              }
            }}
            disabled={loading}
          >
            {t("create.reset")}
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5">
        <Stepper steps={steps} current={step} />
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      <div className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-6">
        {step === 0 ? (
          <Slide stepKey="basics">
            <div className="space-y-4">
              <div>
                <div className="text-sm font-semibold text-zinc-900">{t("create.s1.title")}</div>
                <div className="mt-1 text-sm text-zinc-600">{t("create.s1.desc")}</div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-zinc-900">{t("create.menuName")}</label>
                  <Input
                    data-tour="create-name"
                    value={draft.name}
                    onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder={t("create.menuNamePh")}
                    autoFocus
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-zinc-900">{t("create.phone")}</label>
                  <Input
                    value={draft.phone}
                    onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                    placeholder={t("common.optional")}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-zinc-900">{t("create.whatsapp")}</label>
                  <Input
                    value={draft.whatsapp}
                    onChange={(e) => setDraft((d) => ({ ...d, whatsapp: e.target.value }))}
                    placeholder={t("common.optional")}
                  />
                </div>
              </div>
              {uxMode === "basic" ? (
                <ContextTip>
                  {t("ux.tip.create.basics")}
                </ContextTip>
              ) : null}
            </div>
          </Slide>
        ) : null}

        {step === 1 ? (
          <Slide stepKey="template">
            <div className="space-y-4">
              <div>
                <div className="text-sm font-semibold text-zinc-900">{t("create.s2.title")}</div>
                <div className="mt-1 text-sm text-zinc-600">{t("create.s2.desc")}</div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {TEMPLATE_IDS.map((tid) => {
                  const active = draft.template === tid;
                  const allowed = isTemplateAllowed(planUser, tid);
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => {
                        if (!allowed) {
                          setUpgradeOpen(true);
                          return;
                        }
                        setDraft((d) => ({ ...d, template: tid }));
                      }}
                      className={[
                        "relative rounded-xl border p-4 text-left transition-colors",
                        active ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 bg-white hover:bg-zinc-50",
                        !allowed ? "opacity-75" : "",
                      ].join(" ")}
                    >
                      {!allowed ? (
                        <span className="absolute right-3 top-3 text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                          {t("common.pro")}
                        </span>
                      ) : null}
                      <div className="text-sm font-semibold text-zinc-900">{t(`create.template.${tid}.name`)}</div>
                      <div className="mt-1 text-xs text-zinc-600">{t(`create.template.${tid}.desc`)}</div>
                      <div className="mt-3 flex h-10 items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-zinc-300" />
                        <div className="h-2 w-16 rounded bg-zinc-200" />
                        <div className="h-2 w-10 rounded bg-zinc-100" />
                      </div>
                    </button>
                  );
                })}
              </div>
              {uxMode === "basic" ? (
                <ContextTip>
                  {t("ux.tip.create.template")}
                </ContextTip>
              ) : null}
            </div>
          </Slide>
        ) : null}

        {step === 2 ? (
          <Slide stepKey="mode">
            <div className="space-y-4">
              <div>
                <div className="text-sm font-semibold text-zinc-900">{t("create.s3.title")}</div>
                <div className="mt-1 text-sm text-zinc-600">{t("create.s3.desc")}</div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {(["online", "internal", "both"]).map((mid) => {
                  const active = draft.mode === mid;
                  return (
                    <button
                      key={mid}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, mode: mid }))}
                      className={[
                        "rounded-xl border p-4 text-left transition-colors",
                        active ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 bg-white hover:bg-zinc-50",
                      ].join(" ")}
                    >
                      <div className="text-sm font-semibold text-zinc-900">{t(`create.mode.${mid}.title`)}</div>
                      <div className="mt-1 text-xs text-zinc-600">{t(`create.mode.${mid}.desc`)}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </Slide>
        ) : null}

        {step === 3 ? (
          <Slide stepKey="customize">
            <div className="space-y-4">
              <div>
                <div className="text-sm font-semibold text-zinc-900">{t("create.s4.title")}</div>
                <div className="mt-1 text-sm text-zinc-600">{t("create.s4.desc")}</div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-zinc-900">{t("create.primaryColor")}</label>
                  <ColorInput
                    value={draft.primaryColor}
                    onChange={(val) => setDraft((d) => ({ ...d, primaryColor: val }))}
                    ariaLabel={t("create.colorAria")}
                  />
                  <div className="mt-1 text-xs text-zinc-500">{t("create.primaryColorHint")}</div>
                </div>

                <div className="sm:col-span-2">
                  {logoPreviewUrl ? (
                    <div className="mb-3 flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={logoPreviewUrl} alt="" className="h-full w-full object-contain" />
                      </div>
                      <div className="min-w-0 text-xs text-zinc-600">{t("create.logoPreviewHint")}</div>
                    </div>
                  ) : null}
                  <MenuAssetUploadField
                    id="create-wizard-logo"
                    label={t("create.logoUpload")}
                    hint={t("create.logoUploadHint")}
                    busy={uploadingLogo}
                    disabled={loading}
                    onPick={onPickLogoFile}
                    hasValue={Boolean(logoFile || logoPreviewUrl)}
                    onClear={clearLogoPick}
                    isAr={isAr}
                    readyMessage={t("create.imageReady")}
                    emptyMessage={t("create.imageEmpty")}
                  />
                </div>
                <div className="sm:col-span-2">
                  {coverPreviewUrl ? (
                    <div className="mb-3 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={coverPreviewUrl} alt="" className="h-32 w-full object-cover" />
                    </div>
                  ) : null}
                  <MenuAssetUploadField
                    id="create-wizard-cover"
                    label={t("create.coverUpload")}
                    hint={t("create.coverUploadHint")}
                    busy={uploadingCover}
                    disabled={loading}
                    onPick={onPickCoverFile}
                    hasValue={Boolean(coverFile || coverPreviewUrl)}
                    onClear={clearCoverPick}
                    isAr={isAr}
                    readyMessage={t("create.imageReady")}
                    emptyMessage={t("create.imageEmpty")}
                  />
                </div>
              </div>

              <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                <div className="text-xs font-semibold text-zinc-700">{t("create.summary")}</div>
                <div className="mt-2 grid gap-2 text-sm text-zinc-700 sm:grid-cols-2">
                  <div>
                    <span className="font-medium text-zinc-900">{t("create.summaryName")}</span> {draft.name || "—"}
                  </div>
                  <div>
                    <span className="font-medium text-zinc-900">{t("create.summaryTemplate")}</span> {draft.template}
                  </div>
                  <div>
                    <span className="font-medium text-zinc-900">{t("create.summaryMode")}</span> {draft.mode}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-zinc-900">{t("common.primary")}:</span>
                    <span className="inline-flex h-5 w-5 rounded border border-zinc-200" style={{ background: draft.primaryColor }} />
                    <span className="font-mono text-xs text-zinc-600">{draft.primaryColor}</span>
                  </div>
                </div>
              </div>
              {isWizardOnboarding ? (
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                    {t("create.firstMenu.demoPrompt.badge")}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-indigo-900">
                    {t("create.firstMenu.demoPrompt.title")}
                  </div>
                  <div className="mt-1 text-sm text-indigo-800">
                    {t("create.firstMenu.demoPrompt.desc")}
                  </div>
                </div>
              ) : null}
            </div>
          </Slide>
        ) : null}
      </div>

      {loading && isWizardOnboarding ? (
        <div className="rounded-xl border border-brand/30 bg-brand/10 p-4">
          <div className="text-sm font-semibold text-ink">{t("create.firstMenu.progress.title")}</div>
          <div className="mt-1 text-sm text-ash">{t("create.firstMenu.progress.desc")}</div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {[
              { key: "creatingMenu", label: t("create.firstMenu.progress.step1") },
              { key: "seedingDemo", label: t("create.firstMenu.progress.step2") },
              { key: "finalizing", label: t("create.firstMenu.progress.step3") },
            ].map((s, idx) => {
              const order = ["creatingMenu", "seedingDemo", "finalizing"];
              const stageIdx = order.indexOf(firstMenuStage);
              const done = stageIdx > idx;
              const active = stageIdx === idx;
              return (
                <div
                  key={s.key}
                  className={[
                    "rounded-lg border px-3 py-2 text-sm",
                    done ? "border-emerald-300 bg-emerald-50 text-emerald-800" : active ? "border-brand/40 bg-white text-ink" : "border-black/10 bg-white/70 text-ash",
                  ].join(" ")}
                >
                  {s.label}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="ghost" onClick={() => router.push("/dashboard")} disabled={loading}>
          {t("common.cancel")}
        </Button>

        <div className="flex gap-2">
          <Button type="button" variant="subtle" onClick={back} disabled={loading || step === 0}>
            {t("common.back")}
          </Button>
          {step < steps.length - 1 ? (
            <Button type="button" data-tour="create-next" onClick={next} disabled={loading || !canNext}>
              {t("common.next")}
            </Button>
          ) : (
            <Button
              type="button"
              data-tour="create-submit"
              onClick={submit}
              disabled={loading || !draft.name.trim() || atMenuLimit}
            >
              {loading ? (isWizardOnboarding ? t("create.firstMenu.creating") : t("create.creating")) : t("create.submit")}
            </Button>
          )}
        </div>
      </div>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        title={t("create.upgradeWizardTitle")}
        description={t("create.upgradeWizardDesc")}
        benefits={[t("create.upgradeWizardB0"), t("create.upgradeWizardB1"), t("create.upgradeWizardB2")]}
        ctaPlan="pro"
      />
    </div>
  );
}

