"use client";

import { Modal } from "../ui/Modal";
import { useI18n } from "../../lib/i18n/useI18n";
import VoiceMenuInputPanel from "./VoiceMenuInputPanel";

export default function AiMenuOnboardingModal({
  open,
  busy,
  initialMode = "voice",
  onSkip,
  onSubmitTranscript,
  onSubmitPhotos,
}) {
  const { t, locale, isAr } = useI18n();
  const copy = {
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
    skip: t("ai.onboarding.skip"),
    submit: t("ai.onboarding.submit"),
    submitPhoto: t("ai.onboarding.photo.submit"),
    clear: t("common.clear"),
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        if (busy) return;
        onSkip?.();
      }}
      title={t("ai.onboarding.title")}
      description={t("ai.onboarding.desc")}
      className="max-w-[min(780px,calc(100%-1rem))]"
    >
      <div dir={isAr ? "rtl" : "ltr"}>
        <VoiceMenuInputPanel
          key={initialMode}
          busy={busy}
          locale={locale}
          initialMode={initialMode}
          copy={copy}
          onSkip={onSkip}
          onSubmitTranscript={onSubmitTranscript}
          onSubmitPhotos={onSubmitPhotos}
        />
      </div>
    </Modal>
  );
}

