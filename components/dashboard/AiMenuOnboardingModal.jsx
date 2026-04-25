"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

function MicIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6 11a6 6 0 1 0 12 0M12 18v3M8.5 21h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function AiMenuOnboardingModal({
  open,
  busy,
  onSkip,
  onSubmitTranscript,
}) {
  const { t, locale, isAr } = useI18n();
  const [mode, setMode] = useState("voice"); // voice | text
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const [voiceSupported] = useState(
    () => typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
  );
  const recognitionRef = useRef(null);
  const effectiveMode = voiceSupported ? mode : "text";

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  function startListening() {
    if (!voiceSupported || listening || busy) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = locale === "ar" ? "ar-IQ" : "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setSpeechError("");
      setListening(true);
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event?.error === "not-allowed") setSpeechError(t("ai.onboarding.voice.errPermission"));
      else if (event?.error === "no-speech") setSpeechError(t("ai.onboarding.voice.errNoSpeech"));
      else setSpeechError(t("ai.onboarding.voice.errGeneric"));
    };
    recognition.onend = () => {
      setListening(false);
    };
    recognition.onresult = (event) => {
      const chunks = [];
      for (let i = 0; i < event.results.length; i += 1) {
        const chunk = event.results[i]?.[0]?.transcript;
        if (chunk) chunks.push(chunk);
      }
      setTranscript(chunks.join(" ").replace(/\s+/g, " ").trim());
    };

    recognition.start();
  }

  function stopListening() {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch {
      // ignore
    }
  }

  async function submitIntent() {
    const clean = transcript.trim();
    if (!clean || busy) return;
    await onSubmitTranscript?.(clean);
  }

  const orbStateClass = busy
    ? "shadow-[0_0_60px_rgba(34,197,94,0.35)] ring-emerald-400/40"
    : listening
      ? "shadow-[0_0_70px_rgba(99,102,241,0.45)] ring-indigo-400/50"
      : "shadow-[0_0_40px_rgba(161,161,170,0.25)] ring-zinc-300/60";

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
      <div className="space-y-4" dir={isAr ? "rtl" : "ltr"}>
        <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-4">
          <div className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -left-10 -bottom-16 h-32 w-32 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="relative flex flex-col items-center gap-3 text-center">
            <div className={cn("grid h-16 w-16 place-items-center rounded-full ring-4 transition-all duration-300", orbStateClass)}>
              <MicIcon className={cn("h-8 w-8", listening ? "animate-pulse text-indigo-500" : "text-zinc-700")} />
            </div>
            <div className="text-sm font-semibold text-zinc-900">{t("ai.onboarding.hero")}</div>
            <div className="text-xs text-zinc-600">
              {busy ? t("ai.onboarding.state.processing") : listening ? t("ai.onboarding.state.listening") : t("ai.onboarding.state.idle")}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {voiceSupported ? (
            <Button
              type="button"
              variant={effectiveMode === "voice" ? "primary" : "secondary"}
              onClick={() => setMode("voice")}
              disabled={busy}
            >
              {t("ai.onboarding.mode.voice")}
            </Button>
          ) : null}
          <Button
            type="button"
            variant={effectiveMode === "text" ? "primary" : "secondary"}
            onClick={() => setMode("text")}
            disabled={busy}
          >
            {t("ai.onboarding.mode.text")}
          </Button>
          {!voiceSupported ? (
            <span className="inline-flex items-center rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-600">
              {t("ai.onboarding.voice.notSupported")}
            </span>
          ) : null}
        </div>

        {effectiveMode === "voice" && voiceSupported ? (
          <div className="rounded-2xl border border-zinc-200/70 bg-white p-3">
            <div className="flex flex-wrap items-center gap-2">
              {!listening ? (
                <Button type="button" onClick={startListening} disabled={busy}>
                  {t("ai.onboarding.voice.start")}
                </Button>
              ) : (
                <Button type="button" variant="danger" onClick={stopListening} disabled={busy}>
                  {t("ai.onboarding.voice.stop")}
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                onClick={() => setTranscript("")}
                disabled={busy || !transcript.trim()}
              >
                {t("common.clear")}
              </Button>
            </div>
            <p className="mt-2 text-xs text-zinc-500">{t("ai.onboarding.voice.hint")}</p>
            {speechError ? (
              <div className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {speechError}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">
            {t("ai.onboarding.intentLabel")}
          </label>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={7}
            className="w-full rounded-2xl border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10"
            placeholder={t("ai.onboarding.intentPlaceholder")}
            disabled={busy}
          />
        </div>

        <div className="flex flex-wrap justify-between gap-2">
          <Button type="button" variant="ghost" onClick={onSkip} disabled={busy}>
            {t("ai.onboarding.skip")}
          </Button>
          <Button type="button" onClick={submitIntent} loading={busy} disabled={busy || !transcript.trim()}>
            {t("ai.onboarding.submit")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

