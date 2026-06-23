"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { menuApi } from "../../features/menu/menu.api";
import { createMenuFromAiCatalog } from "../../features/menu/aiMenuCreate";
import { normalizeAiCatalog, parseAiWithFallback } from "../../lib/ai/menuParseUtils";
import { useI18n } from "../../lib/i18n/useI18n";
import { useMenuContext } from "../../store/menuContext";
import { useDashboardUxStore } from "../../store/dashboardUxStore";
import { getAuthUser } from "../../lib/authSession";
import { useToastStore } from "../ui/toastStore";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import VoiceMenuInputPanel from "./VoiceMenuInputPanel";
import AiCatalogReviewModal from "./AiCatalogReviewModal";

/**
 * Opens AI menu-from-photos flow (parse → review → create menu).
 */
export default function MenuPhotoAiLauncher({
  variant = "primary",
  size,
  className = "",
  onCreated,
}) {
  const router = useRouter();
  const { t, locale, isAr } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const setActiveMenu = useMenuContext((s) => s.setActiveMenu);
  const completeAiOnboardingFor = useDashboardUxStore((s) => s.completeAiOnboardingFor);
  const markOnboardingStepFor = useDashboardUxStore((s) => s.markOnboardingStepFor);

  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewDraft, setReviewDraft] = useState(null);

  const panelCopy = {
    hero: t("ai.onboarding.hero"),
    heroVoice: t("ai.onboarding.heroVoice"),
    heroText: t("ai.onboarding.heroText"),
    heroPhoto: t("ai.onboarding.heroPhoto"),
    stateProcessing: t("ai.onboarding.state.processing"),
    stateListening: t("ai.onboarding.state.listening"),
    stateIdle: t("ai.onboarding.state.idle"),
    modeVoice: t("ai.onboarding.mode.voice"),
    modeText: t("ai.onboarding.mode.text"),
    modePhoto: t("ai.onboarding.mode.photo"),
    voiceNotSupported: t("ai.onboarding.voice.notSupported"),
    voiceStart: t("ai.onboarding.voice.start"),
    voiceStop: t("ai.onboarding.voice.stop"),
    voiceHint: t("ai.onboarding.voice.hint"),
    voiceErrPermission: t("ai.onboarding.voice.errPermission"),
    voiceErrNoSpeech: t("ai.onboarding.voice.errNoSpeech"),
    voiceErrNetwork: t("ai.onboarding.voice.errNetwork"),
    voiceErrAudioCapture: t("ai.onboarding.voice.errAudioCapture"),
    voiceErrGeneric: t("ai.onboarding.voice.errGeneric"),
    intentLabel: t("ai.onboarding.intentLabel"),
    intentPlaceholder: t("ai.onboarding.intentPlaceholder"),
    photoLabel: t("ai.onboarding.photo.label"),
    photoSelected: t("ai.onboarding.photo.selected"),
    photoHintLabel: t("ai.onboarding.photo.hintLabel"),
    photoHintPlaceholder: t("ai.onboarding.photo.hintPlaceholder"),
    photoHint: t("ai.onboarding.photo.hint"),
    skip: t("common.cancel"),
    submit: t("ai.onboarding.submit"),
    submitPhoto: t("ai.onboarding.photo.submit"),
    clear: t("common.clear"),
  };

  const finishCreate = useCallback(
    async (catalog, options = {}) => {
      let createdMenuId = null;
      try {
        const createdMenu = await createMenuFromAiCatalog(catalog, {
          ...options,
          defaultMenuName: t("ai.onboarding.defaultMenuName"),
        });
        createdMenuId = createdMenu.id;
        const userId = getAuthUser()?.id ? String(getAuthUser().id) : "";
        if (userId) {
          completeAiOnboardingFor(userId);
          markOnboardingStepFor(userId, "aiCompleted", true);
          markOnboardingStepFor(userId, "entryChosen", "ai");
        }
        setActiveMenu(createdMenu);
        setOpen(false);
        setReviewOpen(false);
        setReviewDraft(null);
        pushToast({
          title: t("ai.onboarding.successTitle"),
          message: createdMenu.name || t("common.menu"),
          variant: "success",
        });
        onCreated?.(createdMenu);
        router.push("/dashboard/menu");
        router.refresh();
      } catch (e) {
        if (createdMenuId) {
          try {
            await menuApi.deleteMenu(createdMenuId);
          } catch {
            // ignore rollback
          }
        }
        pushToast({
          title: t("ai.onboarding.errorTitle"),
          message: e?.message || t("ai.onboarding.errorMsg"),
          variant: "danger",
        });
        throw e;
      }
    },
    [
      completeAiOnboardingFor,
      markOnboardingStepFor,
      onCreated,
      pushToast,
      router,
      setActiveMenu,
      t,
    ],
  );

  const handleTranscriptSubmit = useCallback(
    async (transcript) => {
      if (!transcript || busy) return;
      setBusy(true);
      try {
        const parsedJson = await parseAiWithFallback(
          (nextTranscript) =>
            menuApi.parseMenuWithAi({
              transcript: nextTranscript,
              locale: locale === "ar" ? "ar" : "en",
            }),
          { transcript, locale: locale === "ar" ? "ar" : "en" },
        );
        const normalized = normalizeAiCatalog(parsedJson?.data, { transcript, locale });
        if (!normalized.categories.length) throw new Error(t("ai.onboarding.err.emptyCatalog"));
        setReviewDraft(normalized);
        setReviewOpen(true);
      } catch (e) {
        pushToast({
          title: t("ai.onboarding.errorTitle"),
          message: e?.message || t("ai.onboarding.errorMsg"),
          variant: "danger",
        });
      } finally {
        setBusy(false);
      }
    },
    [busy, locale, pushToast, t],
  );

  const handlePhotoSubmit = useCallback(
    async (files, hint = "") => {
      if (!Array.isArray(files) || files.length === 0 || busy) return;
      setBusy(true);
      try {
        const form = new FormData();
        for (const file of files.slice(0, 6)) form.append("images", file);
        if (hint) form.set("hint", hint);
        form.set("locale", locale === "ar" ? "ar" : "en");
        const parsedJson = await menuApi.parseMenuPhotoWithAi(form);
        const normalized = normalizeAiCatalog(parsedJson?.data, { transcript: hint, locale });
        if (!normalized.categories.length) throw new Error(t("ai.onboarding.err.emptyCatalog"));
        setReviewDraft(normalized);
        setReviewOpen(true);
      } catch (e) {
        pushToast({
          title: t("ai.onboarding.errorTitle"),
          message: e?.message || t("ai.onboarding.errorMsg"),
          variant: "danger",
        });
      } finally {
        setBusy(false);
      }
    },
    [busy, locale, pushToast, t],
  );

  const submitReview = useCallback(
    async (draft) => {
      if (reviewBusy) return;
      setReviewBusy(true);
      try {
        await finishCreate(draft, {
          source: "gemini-vision",
          applyIdentity: draft?.applyIdentity,
          attachPlaceholderImages: draft?.attachPlaceholderImages !== false,
        });
      } finally {
        setReviewBusy(false);
      }
    },
    [finishCreate, reviewBusy],
  );

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        onClick={() => setOpen(true)}
      >
        {t("menu.photo.cta")}
      </Button>

      <Modal
        open={open}
        onClose={() => {
          if (busy) return;
          setOpen(false);
        }}
        title={t("menu.photo.modalTitle")}
        description={t("menu.photo.modalDesc")}
        className="max-w-[min(780px,calc(100%-1rem))]"
      >
        <div dir={isAr ? "rtl" : "ltr"}>
          <VoiceMenuInputPanel
            key="photo-launcher"
            busy={busy}
            locale={locale}
            initialMode="photo"
            copy={panelCopy}
            onSkip={() => {
              if (busy) return;
              setOpen(false);
            }}
            onSubmitPhotos={handlePhotoSubmit}
            onSubmitTranscript={handleTranscriptSubmit}
          />
        </div>
      </Modal>

      {reviewOpen ? (
        <AiCatalogReviewModal
          open={reviewOpen}
          busy={reviewBusy}
          catalog={reviewDraft}
          title={t("ai.review.title")}
          description={t("ai.review.desc")}
          copy={{
            menuName: t("ai.review.menuName"),
            applyIdentity: t("ai.review.applyIdentity"),
            attachPlaceholderImages: t("ai.review.attachPlaceholderImages"),
            primaryColor: t("ai.review.primaryColor"),
            secondaryColor: t("ai.review.secondaryColor"),
            accentColor: t("ai.review.accentColor"),
            fontFamily: t("ai.review.fontFamily"),
            removeCategory: t("ai.review.removeCategory"),
            removeItem: t("ai.review.removeItem"),
            cancel: t("common.cancel"),
            confirm: t("ai.review.confirmCreate"),
          }}
          onClose={() => {
            if (reviewBusy) return;
            setReviewOpen(false);
            setReviewDraft(null);
          }}
          onConfirm={submitReview}
        />
      ) : null}
    </>
  );
}

