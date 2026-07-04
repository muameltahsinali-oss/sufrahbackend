/** Shared Web Audio context for cashier order alerts (unlocked after user gesture). */
let sharedCtx = null;

const ALERT_NOTES = [523.25, 659.25, 783.99]; // C5, E5, G5
const NOTE_MS = 220;
const GAP_MS = 60;
const REPEAT_GAP_MS = 350;
const MASTER_GAIN = 0.38;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx || sharedCtx.state === "closed") {
    sharedCtx = new Ctx();
  }
  return sharedCtx;
}

/** Resume AudioContext after a user tap/click (browser autoplay policy). */
export async function unlockCashierAudio() {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === "suspended") await ctx.resume();
    return ctx.state === "running";
  } catch {
    return false;
  }
}

function scheduleTone(ctx, freq, startSec, noteSec, masterGain) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = "square";
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0.0001, startSec);
  env.gain.exponentialRampToValueAtTime(1, startSec + 0.012);
  env.gain.setValueAtTime(1, startSec + noteSec - 0.04);
  env.gain.exponentialRampToValueAtTime(0.0001, startSec + noteSec);
  osc.connect(env);
  env.connect(masterGain);
  osc.start(startSec);
  osc.stop(startSec + noteSec + 0.02);
}

function playPattern(ctx, { repeats = 2, noteMs = NOTE_MS, gapMs = GAP_MS, repeatGapMs = REPEAT_GAP_MS } = {}) {
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = MASTER_GAIN;
  master.connect(ctx.destination);

  const noteSec = noteMs / 1000;
  const gapSec = gapMs / 1000;
  const repeatGapSec = repeatGapMs / 1000;
  const patternLen = ALERT_NOTES.length * (noteSec + gapSec) - gapSec;

  for (let r = 0; r < repeats; r += 1) {
    const base = now + r * (patternLen + repeatGapSec);
    ALERT_NOTES.forEach((freq, i) => {
      scheduleTone(ctx, freq, base + i * (noteSec + gapSec), noteSec, master);
    });
  }

  const totalMs = repeats * patternLen * 1000 + Math.max(0, repeats - 1) * repeatGapMs + 80;
  return totalMs;
}

/**
 * Play cashier new-order alert.
 * @param {{ preview?: boolean }} [options] — preview: single short tri-tone when enabling sound
 */
export async function playCashierOrderAlert(options = {}) {
  const preview = Boolean(options.preview);
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === "suspended") await ctx.resume();
    if (ctx.state !== "running") return;

    playPattern(ctx, preview
      ? { repeats: 1, noteMs: 180, gapMs: 50, repeatGapMs: 0 }
      : { repeats: 2, noteMs: NOTE_MS, gapMs: GAP_MS, repeatGapMs: REPEAT_GAP_MS });
  } catch {
    /* browser blocked or audio unavailable */
  }
}
