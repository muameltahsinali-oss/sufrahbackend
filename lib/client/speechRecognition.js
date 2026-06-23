/**
 * Browser speech recognition helpers (Web Speech API).
 * Chrome requires a live microphone grant before SpeechRecognition starts reliably.
 */

export function isSpeechRecognitionSupported() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
}

export function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function resolveSpeechLang(locale) {
  if (locale === "ar") {
    const fromNavigator = typeof navigator !== "undefined" ? navigator.languages || [] : [];
    const match = fromNavigator.find((lang) => String(lang || "").toLowerCase().startsWith("ar"));
    if (match) return match;
    return "ar-SA";
  }
  if (locale === "en") return "en-US";
  return locale || "en-US";
}

export async function ensureMicrophoneAccess() {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    return { ok: true };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    for (const track of stream.getTracks()) track.stop();
    return { ok: true };
  } catch (err) {
    const name = String(err?.name || "");
    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      return { ok: false, code: "not-allowed" };
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return { ok: false, code: "audio-capture" };
    }
    return { ok: false, code: "generic" };
  }
}

export function buildTranscriptFromResults(event) {
  const chunks = [];
  for (let i = 0; i < event.results.length; i += 1) {
    const chunk = event.results[i]?.[0]?.transcript;
    if (chunk) chunks.push(chunk);
  }
  return chunks.join(" ").replace(/\s+/g, " ").trim();
}

export function hasFinalResult(event) {
  for (let i = event.resultIndex; i < event.results.length; i += 1) {
    if (event.results[i]?.isFinal) return true;
  }
  return false;
}

export function mergeTranscript(base, addition) {
  const left = String(base || "").trim();
  const right = String(addition || "").trim();
  if (!right) return left;
  if (!left) return right;
  if (left.includes(right) || right.startsWith(left)) return right;
  return `${left} ${right}`.replace(/\s+/g, " ").trim();
}

export function isIgnorableSpeechError(code) {
  return code === "aborted" || code === "no-speech";
}
