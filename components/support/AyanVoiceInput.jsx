"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";

export default function AyanVoiceInput({ disabled, onTranscript, className = "" }) {
  const { t, locale } = useI18n();
  const [supported] = useState(
    () => typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
  );
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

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
      let text = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        text += event.results[i][0]?.transcript || "";
      }
      if (text.trim()) onTranscript?.(text.trim());
    };

    recognition.onerror = () => {
      setError(t("support.ayan.voiceError"));
      setListening(false);
    };

    recognition.onend = () => setListening(false);

    setError("");
    setListening(true);
    recognition.start();
  }

  function stop() {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setListening(false);
  }

  if (!supported) return null;

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <button
        type="button"
        onClick={listening ? stop : start}
        disabled={disabled}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl border text-sm transition",
          listening
            ? "border-rose-300 bg-rose-50 text-rose-600"
            : "border-black/10 text-graphite hover:bg-mist",
          disabled && "opacity-50",
        )}
        aria-label={t("support.ayan.voice")}
        title={t("support.ayan.voice")}
      >
        {listening ? "■" : "🎤"}
      </button>
      {error ? <span className="text-[10px] text-rose-600">{error}</span> : null}
    </div>
  );
}
