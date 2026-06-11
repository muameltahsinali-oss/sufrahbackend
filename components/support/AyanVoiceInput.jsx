"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

function buildTranscript(event) {
  const chunks = [];
  for (let i = 0; i < event.results.length; i += 1) {
    const chunk = event.results[i]?.[0]?.transcript;
    if (chunk) chunks.push(chunk);
  }
  return chunks.join(" ").replace(/\s+/g, " ").trim();
}

function hasFinalResult(event) {
  for (let i = event.resultIndex; i < event.results.length; i += 1) {
    if (event.results[i]?.isFinal) return true;
  }
  return false;
}

export default function AyanVoiceInput({
  disabled,
  onInterim,
  onComplete,
  compact = false,
  className = "",
}) {
  const { t, locale } = useI18n();
  const [supported] = useState(
    () => typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
  );
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);
  const latestTranscriptRef = useRef("");
  const deliveredRef = useRef(false);

  useEffect(() => {
    return () => {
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

  function start() {
    if (!supported || listening || disabled) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.lang = locale === "ar" ? "ar-IQ" : "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const text = buildTranscript(event);
      if (!text) return;
      latestTranscriptRef.current = text;
      onInterim?.(text);
      if (hasFinalResult(event)) {
        deliverComplete(text);
      }
    };

    recognition.onerror = () => {
      setError(t("support.ayan.voiceError"));
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      deliverComplete(latestTranscriptRef.current);
      latestTranscriptRef.current = "";
      deliveredRef.current = false;
    };

    setError("");
    deliveredRef.current = false;
    latestTranscriptRef.current = "";
    setListening(true);
    recognition.start();
  }

  function stop() {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
  }

  if (!supported) return null;

  const label = t("support.ayan.voice");
  const sizeClass = compact ? "h-9 w-9 rounded-lg" : "h-10 w-10 rounded-xl";

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <button
        type="button"
        onClick={listening ? stop : start}
        disabled={disabled}
        className={cn("relative shrink-0", disabled && "opacity-50")}
        aria-label={label}
        title={label}
      >
        {listening ? (
          <span
            className={cn("absolute inset-0 animate-ping rounded-lg bg-brand/25", sizeClass)}
            aria-hidden="true"
          />
        ) : null}
        <span
          className={cn(
            "relative flex items-center justify-center transition-all duration-200",
            sizeClass,
            listening
              ? "bg-brand text-white shadow-md shadow-brand/20 ring-2 ring-brand/25"
              : "border border-black/10 bg-white text-brand hover:border-brand/35 hover:bg-brand/5",
          )}
        >
          {listening ? (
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
