"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../ui/Button";
import { cn } from "../ui/cn";

function MicIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6 11a6 6 0 1 0 12 0M12 18v3M8.5 21h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function resolveInitialMode(initialMode, voiceSupported, supportsPhotoMode) {
  if (initialMode === "photo" && supportsPhotoMode) return "photo";
  if (initialMode === "text") return "text";
  if (initialMode === "voice" && voiceSupported) return "voice";
  return "text";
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

  const orbStateClass = busy
    ? "shadow-[0_0_60px_rgba(190,0,24,0.35)] ring-emerald-400/40"
    : listening
      ? "shadow-[0_0_70px_rgba(99,102,241,0.45)] ring-indigo-400/50"
      : "shadow-[0_0_40px_rgba(161,161,170,0.25)] ring-zinc-300/60";

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-50/70 px-4 py-4">
        <div className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-10 -bottom-16 h-32 w-32 rounded-full bg-[rgba(190,0,24,0.1)] blur-3xl" />
        <div className="relative flex flex-col items-center gap-3 text-center">
          <div className={cn("grid h-16 w-16 place-items-center rounded-full ring-4 transition-all duration-300", orbStateClass)}>
            <MicIcon className={cn("h-8 w-8", listening ? "animate-pulse text-indigo-500" : "text-zinc-700")} />
          </div>
          <div className="text-sm font-semibold text-zinc-900">{copy.hero}</div>
          <div className="text-xs text-zinc-600">
            {busy ? copy.stateProcessing : listening ? copy.stateListening : copy.stateIdle}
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
            {copy.modeVoice}
          </Button>
        ) : null}
        <Button
          type="button"
          variant={effectiveMode === "text" ? "primary" : "secondary"}
          onClick={() => setMode("text")}
          disabled={busy}
        >
          {copy.modeText}
        </Button>
        {supportsPhotoMode ? (
          <Button
            type="button"
            variant={effectiveMode === "photo" ? "primary" : "secondary"}
            onClick={() => setMode("photo")}
            disabled={busy}
          >
            {copy.modePhoto}
          </Button>
        ) : null}
        {!voiceSupported ? (
          <span className="inline-flex items-center rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-600">
            {copy.voiceNotSupported}
          </span>
        ) : null}
      </div>

      {effectiveMode === "voice" && voiceSupported ? (
        <div className="rounded-2xl border border-zinc-200/70 bg-white p-3">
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
          <p className="mt-2 text-xs text-zinc-500">{copy.voiceHint}</p>
          {speechError ? (
            <div className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {speechError}
            </div>
          ) : null}
        </div>
      ) : null}

      {effectiveMode === "photo" ? (
        <div className="space-y-3 rounded-2xl border border-zinc-200/70 bg-white p-3">
          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">
              {copy.photoLabel}
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={busy}
              onChange={(event) => {
                const selected = Array.from(event.target.files || []);
                setPhotoFiles(selected.slice(0, 6));
              }}
            />
          </div>
          {photoFiles.length ? (
            <div className="rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
              {copy.photoSelected.replace("{count}", String(photoFiles.length))}
            </div>
          ) : null}
          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">
              {copy.photoHintLabel}
            </label>
            <textarea
              value={photoHint}
              onChange={(event) => setPhotoHint(event.target.value)}
              rows={4}
              className="w-full rounded-2xl border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10"
              placeholder={copy.photoHintPlaceholder}
              disabled={busy}
            />
          </div>
          <p className="text-xs text-zinc-500">{copy.photoHint}</p>
        </div>
      ) : (
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-500">
            {copy.intentLabel}
          </label>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={7}
            className="w-full rounded-2xl border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10"
            placeholder={copy.intentPlaceholder}
            disabled={busy}
          />
        </div>
      )}

      <div className="flex flex-wrap justify-between gap-2">
        {onSkip ? (
          <Button type="button" variant="ghost" onClick={onSkip} disabled={busy}>
            {copy.skip}
          </Button>
        ) : <span />}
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
