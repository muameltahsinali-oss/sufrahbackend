"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";
import AiInputModeHero from "./AiInputModeHero";
import MenuPhotoCaptureField from "./MenuPhotoCaptureField";

function resolveInitialMode(initialMode, voiceSupported, supportsPhotoMode) {
  if (initialMode === "photo" && supportsPhotoMode) return "photo";
  if (initialMode === "text") return "text";
  if (initialMode === "voice" && voiceSupported) return "voice";
  return "text";
}

function ModeTab({ active, disabled, onClick, children }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
        active
          ? "bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200"
          : "text-zinc-600 hover:bg-white/60 hover:text-zinc-900",
        "disabled:cursor-not-allowed disabled:opacity-50",
      )}
    >
      {children}
    </button>
  );
}

export default function VoiceMenuInputPanel({
  busy = false,
  locale = "ar",
  copy,
  initialMode = "voice",
  onSubmitTranscript,
  onSubmitPhotos,
  onSkip,
}) {
  const supportsPhotoMode = typeof onSubmitPhotos === "function";
  const [voiceSupported] = useState(
    () => typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
  );
  const [mode, setMode] = useState(() =>
    resolveInitialMode(initialMode, voiceSupported, supportsPhotoMode),
  );
  const [transcript, setTranscript] = useState("");
  const [photoHint, setPhotoHint] = useState("");
  const [photoFiles, setPhotoFiles] = useState([]);
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const recognitionRef = useRef(null);
  const effectiveMode = voiceSupported ? mode : mode === "voice" ? "text" : mode;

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
      if (event?.error === "not-allowed") setSpeechError(copy.voiceErrPermission);
      else if (event?.error === "no-speech") setSpeechError(copy.voiceErrNoSpeech);
      else setSpeechError(copy.voiceErrGeneric);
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
    if (busy) return;
    if (effectiveMode === "photo") {
      if (!photoFiles.length) return;
      await onSubmitPhotos?.(photoFiles, photoHint.trim());
      return;
    }
    const clean = transcript.trim();
    if (!clean) return;
    await onSubmitTranscript?.(clean);
  }

  const heroTitle =
    effectiveMode === "voice"
      ? copy.heroVoice || copy.hero
      : effectiveMode === "photo"
        ? copy.heroPhoto || copy.hero
        : copy.heroText || copy.hero;

  const heroSubtitle = busy
    ? copy.stateProcessing
    : effectiveMode === "voice" && listening
      ? copy.stateListening
      : copy.stateIdle;

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-2xl border border-zinc-200/80 bg-zinc-100/80 p-1">
        {voiceSupported ? (
          <ModeTab active={effectiveMode === "voice"} disabled={busy} onClick={() => setMode("voice")}>
            {copy.modeVoice}
          </ModeTab>
        ) : null}
        <ModeTab active={effectiveMode === "text"} disabled={busy} onClick={() => setMode("text")}>
          {copy.modeText}
        </ModeTab>
        {supportsPhotoMode ? (
          <ModeTab active={effectiveMode === "photo"} disabled={busy} onClick={() => setMode("photo")}>
            {copy.modePhoto}
          </ModeTab>
        ) : null}
      </div>

      {!voiceSupported && effectiveMode !== "photo" ? (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
          {copy.voiceNotSupported}
        </div>
      ) : null}

      <AiInputModeHero
        mode={effectiveMode}
        title={heroTitle}
        subtitle={heroSubtitle}
        listening={listening}
        busy={busy}
      />

      {effectiveMode === "voice" && voiceSupported ? (
        <div className="space-y-3 rounded-2xl border border-violet-100/80 bg-violet-50/30 p-4">
          <div className="flex flex-wrap items-center gap-2">
            {!listening ? (
              <Button type="button" onClick={startListening} disabled={busy}>
                {copy.voiceStart}
              </Button>
            ) : (
              <Button type="button" variant="danger" onClick={stopListening} disabled={busy}>
                {copy.voiceStop}
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              onClick={() => setTranscript("")}
              disabled={busy || !transcript.trim()}
            >
              {copy.clear}
            </Button>
          </div>
          <p className="text-xs text-zinc-600">{copy.voiceHint}</p>
          {speechError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {speechError}
            </div>
          ) : null}
          {transcript.trim() ? (
            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">
                {copy.intentLabel}
              </label>
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                rows={4}
                className="w-full rounded-2xl border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-900 outline-none transition focus:border-violet-300 focus:ring-2 focus:ring-violet-500/15"
                placeholder={copy.intentPlaceholder}
                disabled={busy}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {effectiveMode === "text" ? (
        <div className="space-y-2 rounded-2xl border border-sky-100/80 bg-sky-50/20 p-4">
          <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">
            {copy.intentLabel}
          </label>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={7}
            className="w-full rounded-2xl border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-900 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-500/15"
            placeholder={copy.intentPlaceholder}
            disabled={busy}
          />
        </div>
      ) : null}

      {effectiveMode === "photo" ? (
        <div className="space-y-3 rounded-2xl border border-rose-100/80 bg-rose-50/20 p-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">
              {copy.photoLabel}
            </label>
            <MenuPhotoCaptureField files={photoFiles} onChange={setPhotoFiles} disabled={busy} />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">
              {copy.photoHintLabel}
            </label>
            <textarea
              value={photoHint}
              onChange={(event) => setPhotoHint(event.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-900 outline-none transition focus:border-rose-300 focus:ring-2 focus:ring-rose-500/15"
              placeholder={copy.photoHintPlaceholder}
              disabled={busy}
            />
          </div>
          <p className="text-xs text-zinc-500">{copy.photoHint}</p>
        </div>
      ) : null}

      <div className="flex flex-wrap justify-between gap-2 border-t border-zinc-100 pt-3">
        {onSkip ? (
          <Button type="button" variant="ghost" onClick={onSkip} disabled={busy}>
            {copy.skip}
          </Button>
        ) : (
          <span />
        )}
        <Button
          type="button"
          onClick={submitIntent}
          loading={busy}
          disabled={busy || (effectiveMode === "photo" ? photoFiles.length === 0 : !transcript.trim())}
        >
          {effectiveMode === "photo" ? copy.submitPhoto : copy.submit}
        </Button>
      </div>
    </div>
  );
}
