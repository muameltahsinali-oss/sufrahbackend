"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import {
  buildTranscriptFromResults,
  ensureMicrophoneAccess,
  getSpeechRecognitionCtor,
  hasFinalResult,
  isIgnorableSpeechError,
  isSpeechRecognitionSupported,
  resolveSpeechLang,
} from "../../lib/client/speechRecognition";

export default function AyanVoiceInput({
  disabled,
  onInterim,
  onComplete,
  compact = false,
  className = "",
}) {
  const { t, locale } = useI18n();
  const [supported] = useState(() => isSpeechRecognitionSupported());
  const [listening, setListening] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);
  const latestTranscriptRef = useRef("");
  const deliveredRef = useRef(false);
  const wantListeningRef = useRef(false);

  useEffect(() => {
    return () => {
      wantListeningRef.current = false;
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  function deliverComplete(text) {
    const clean = String(text || "").trim();
    if (!clean || deliveredRef.current) return;
    deliveredRef.current = true;
    onComplete?.(clean);
  }

  function attachHandlers(recognition) {
    recognition.onresult = (event) => {
      const text = buildTranscriptFromResults(event);
      if (!text) return;
      latestTranscriptRef.current = text;
      onInterim?.(text);
      if (hasFinalResult(event)) {
        deliverComplete(text);
      }
    };

    recognition.onerror = (event) => {
      const code = String(event?.error || "");
      if (isIgnorableSpeechError(code)) return;
      wantListeningRef.current = false;
      setError(t("support.ayan.voiceError"));
      setListening(false);
      setStarting(false);
    };

    recognition.onend = () => {
      setListening(false);
      setStarting(false);
      deliverComplete(latestTranscriptRef.current);
      latestTranscriptRef.current = "";
      deliveredRef.current = false;
      wantListeningRef.current = false;
    };

    recognition.onstart = () => {
      setError("");
      setListening(true);
      setStarting(false);
    };
  }

  async function start() {
    if (!supported || listening || starting || disabled) return;
    const SR = getSpeechRecognitionCtor();
    if (!SR) return;

    setStarting(true);
    setError("");
    deliveredRef.current = false;
    latestTranscriptRef.current = "";
    wantListeningRef.current = true;

    const mic = await ensureMicrophoneAccess();
    if (!mic.ok) {
      wantListeningRef.current = false;
      setStarting(false);
      setError(t("support.ayan.voiceError"));
      return;
    }

    if (!wantListeningRef.current) {
      setStarting(false);
      return;
    }

    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = resolveSpeechLang(locale);
    recognition.interimResults = true;
    recognition.continuous = false;
    attachHandlers(recognition);

    try {
      recognition.start();
    } catch {
      wantListeningRef.current = false;
      setListening(false);
      setStarting(false);
      setError(t("support.ayan.voiceError"));
    }
  }

  function stop() {
    wantListeningRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
  }

  if (!supported) return null;

  const label = t("support.ayan.voice");
  const sizeClass = compact ? "h-9 w-9 rounded-lg" : "h-10 w-10 rounded-xl";
  const active = listening || starting;

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <button
        type="button"
        onClick={active ? stop : start}
        disabled={disabled || starting}
        className={cn("relative shrink-0", disabled && "opacity-50")}
        aria-label={label}
        title={label}
      >
        {active ? (
          <span
            className={cn("absolute inset-0 animate-ping rounded-lg bg-brand/25", sizeClass)}
            aria-hidden="true"
          />
        ) : null}
        <span
          className={cn(
            "relative flex items-center justify-center transition-all duration-200",
            sizeClass,
            active
              ? "bg-brand text-white shadow-md shadow-brand/20 ring-2 ring-brand/25"
              : "border border-black/10 bg-white text-brand hover:border-brand/35 hover:bg-brand/5",
          )}
        >
          {active ? (
            <Square className="h-3 w-3 fill-current" strokeWidth={0} />
          ) : (
            <Mic className="h-4 w-4" strokeWidth={2.2} />
          )}
        </span>
      </button>
      {error && !compact ? <span className="text-[10px] text-rose-600">{error}</span> : null}
    </div>
  );
}
