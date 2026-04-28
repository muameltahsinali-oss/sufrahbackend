"use client";

import { Modal } from "../ui/Modal";
import { useI18n } from "../../lib/i18n/useI18n";
import VoiceMenuInputPanel from "./VoiceMenuInputPanel";

export default function AiMenuOnboardingModal({
  open,
  busy,
  onSkip,
  onSubmitTranscript,
}) {
  const { t, locale, isAr } = useI18n();
  const copy = {
    hero: t("ai.onboarding.hero"),
    stateProcessing: t("ai.onboarding.state.processing"),
    stateListening: t("ai.onboarding.state.listening"),
    stateIdle: t("ai.onboarding.state.idle"),
    modeVoice: t("ai.onboarding.mode.voice"),
    modeText: t("ai.onboarding.mode.text"),
    voiceNotSupported: t("ai.onboarding.voice.notSupported"),
    voiceStart: t("ai.onboarding.voice.start"),
    voiceStop: t("ai.onboarding.voice.stop"),
    voiceHint: t("ai.onboarding.voice.hint"),
    voiceErrPermission: t("ai.onboarding.voice.errPermission"),
    voiceErrNoSpeech: t("ai.onboarding.voice.errNoSpeech"),
    voiceErrGeneric: t("ai.onboarding.voice.errGeneric"),
    intentLabel: t("ai.onboarding.intentLabel"),
    intentPlaceholder: t("ai.onboarding.intentPlaceholder"),
    skip: t("ai.onboarding.skip"),
    submit: t("ai.onboarding.submit"),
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
          busy={busy}
          locale={locale}
          copy={copy}
          onSkip={onSkip}
          onSubmitTranscript={onSubmitTranscript}
        />
      </div>
    </Modal>
  );
}

