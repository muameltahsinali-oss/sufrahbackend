"use client";

import dynamic from "next/dynamic";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { resolvePageLoader } from "../../templates/_shared/loaders/bank";
import { cn } from "../ui/cn";

const VIEW_LOADERS = {
  "fade-brand": dynamic(() => import("../../templates/_shared/loaders/views/FadeBrand"), { ssr: false }),
  "bakery-dust": dynamic(() => import("../../templates/_shared/loaders/views/BakeryDust"), { ssr: false }),
  "pizza-assemble": dynamic(() => import("../../templates/_shared/loaders/views/PizzaAssemble"), {
    ssr: false,
  }),
  "neon-scan": dynamic(() => import("../../templates/_shared/loaders/views/NeonScan"), { ssr: false }),
  "grill-embers": dynamic(() => import("../../templates/_shared/loaders/views/GrillEmbers"), { ssr: false }),
  "pizza-steam": dynamic(() => import("../../templates/_shared/loaders/views/PizzaSteam"), { ssr: false }),
  "kids-confetti": dynamic(() => import("../../templates/_shared/loaders/views/KidsConfetti"), {
    ssr: false,
  }),
  "fine-line": dynamic(() => import("../../templates/_shared/loaders/views/FineLine"), { ssr: false }),
  "dish-reveal": dynamic(() => import("../../templates/_shared/loaders/views/DishReveal"), { ssr: false }),
  "cutlery-tools": dynamic(() => import("../../templates/_shared/loaders/views/CutleryTools"), { ssr: false }),
  pan: dynamic(() => import("../../templates/_shared/loaders/views/Pan"), { ssr: false }),
  coffee: dynamic(() => import("../../templates/_shared/loaders/views/Coffee"), { ssr: false }),
  cloche: dynamic(() => import("../../templates/_shared/loaders/views/Cloche"), { ssr: false }),
};
const ROUTE_MEMORY_KEY = "safrah:loader:last-path";

function subscribeClientReady() {
  return () => {};
}

function getClientReadySnapshot() {
  return true;
}

function getClientReadyServerSnapshot() {
  return false;
}

function computeShouldRunByRules({ clientReady, contained, resolved, routePath, storageKeys }) {
  if (!clientReady) return true;
  if (typeof window === "undefined") return true;
  try {
    const now = Date.now();
    if (!contained && resolved.frequencyCapSec > 0) {
      const lastRaw = window.localStorage.getItem(storageKeys.last);
      const lastTs = Number(lastRaw);
      if (Number.isFinite(lastTs) && now - lastTs < resolved.frequencyCapSec * 1000) {
        return false;
      }
    }
    if (resolved.trigger === "always") return true;
    if (resolved.trigger === "first-visit") {
      return window.localStorage.getItem(storageKeys.seen) !== "1";
    }
    if (resolved.trigger === "route-change") {
      const prevPath = window.sessionStorage.getItem(ROUTE_MEMORY_KEY);
      return !prevPath || prevPath !== routePath;
    }
    return true;
  } catch {
    return true;
  }
}

function playLoaderTone(style, intensity) {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.value = Math.min(0.1, Math.max(0.02, Number(intensity || 0.65) * 0.08));
    gain.connect(ctx.destination);

    const notes = style === "chime" ? [659.25, 987.77] : [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = style === "chime" ? "sine" : "triangle";
      osc.frequency.value = freq;
      env.gain.setValueAtTime(0.0001, now + idx * 0.08);
      env.gain.exponentialRampToValueAtTime(0.35, now + idx * 0.08 + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.24);
      osc.connect(env);
      env.connect(gain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.26);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 750);
  } catch {
    // Browser blocks autoplay/web-audio until user interaction.
  }
}

/** Instant full-screen shell while the lazy loader chunk loads — must paint before menu body */
function LoaderChunkFallback({ contained = false }) {
  return (
    <div
      className={cn(
        "pointer-events-none inset-0 z-[200] flex items-center justify-center bg-white/97",
        contained ? "absolute" : "fixed",
      )}
      style={{
        boxShadow: "inset 0 0 0 1px color-mix(in oklab, var(--safrah-primary) 12%, transparent)",
      }}
      role="presentation"
      aria-hidden
    >
      <div
        className="h-14 w-14 animate-pulse rounded-full opacity-90"
        style={{
          background: "color-mix(in oklab, var(--safrah-primary) 38%, white)",
          boxShadow: "0 0 0 1px color-mix(in oklab, var(--safrah-primary) 22%, transparent)",
        }}
      />
    </div>
  );
}

/**
 * Full-screen viewport loaders (including `cloche` / clay cover).
 */
function PageLoaderHostRun({
  settings,
  templateId,
  hideChrome,
  contained = false,
  resolved,
  routePath,
  storageKeys,
  clientReady,
}) {
  const [done, setDone] = useState(false);
  const soundPlayedRef = useRef(false);
  const [reduceMotion, setReduceMotion] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fn = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  const motionOff = settings?.motion === "off";
  const shouldRunByRules = computeShouldRunByRules({
    clientReady,
    contained,
    resolved,
    routePath,
    storageKeys,
  });
  const skip =
    hideChrome ||
    (!contained && motionOff) ||
    (!contained && !resolved.enabled) ||
    resolved.mount !== "viewport" ||
    !shouldRunByRules ||
    done;

  const durationMs = reduceMotion ? 220 : resolved.durationMs;
  const showBrandOverlay = Boolean((resolved.showLogo && settings?.logo) || resolved.text);
  const colorStyle = useMemo(() => {
    if (resolved.colorMode !== "custom" || !resolved.customColor) return undefined;
    return {
      "--safrah-primary": resolved.customColor,
      "--safrah-accent": resolved.customColor,
    };
  }, [resolved.colorMode, resolved.customColor]);
  const variantClass =
    resolved.variant === "minimal"
      ? "safrah-loader-variant-minimal"
      : resolved.variant === "bold"
        ? "safrah-loader-variant-bold"
        : "safrah-loader-variant-default";
  const containedClass = contained ? "!absolute !inset-0" : "";
  const intensityClass =
    resolved.intensity <= 0.35
      ? "safrah-loader-intensity-25"
      : resolved.intensity <= 0.5
        ? "safrah-loader-intensity-40"
        : resolved.intensity <= 0.65
          ? "safrah-loader-intensity-55"
          : resolved.intensity <= 0.8
            ? "safrah-loader-intensity-70"
            : "safrah-loader-intensity-85";
  const handleComplete = useCallback(() => {
    try {
      const now = String(Date.now());
      window.localStorage.setItem(storageKeys.last, now);
      window.localStorage.setItem(storageKeys.seen, "1");
    } catch {
      // Ignore storage errors.
    }
    setDone(true);
  }, [storageKeys.last, storageKeys.seen]);
  useEffect(() => {
    soundPlayedRef.current = false;
  }, [resolved.id, routePath]);
  useEffect(() => {
    if (skip || !resolved.sound || soundPlayedRef.current) return;
    soundPlayedRef.current = true;
    playLoaderTone(resolved.soundStyle, resolved.intensity);
  }, [resolved.intensity, resolved.sound, resolved.soundStyle, skip]);

  if (skip) return null;

  const Cmp = VIEW_LOADERS[resolved.id];
  if (!Cmp) return null;

  return (
    <Suspense fallback={<LoaderChunkFallback contained={contained} />}>
      <div style={colorStyle}>
        <Cmp
          durationMs={durationMs}
          intensity={resolved.intensity}
          variant={resolved.variant}
          className={`${variantClass} ${intensityClass} ${containedClass}`}
          onComplete={handleComplete}
        />
        {showBrandOverlay ? (
          <div
            className={cn(
              "pointer-events-none inset-x-0 top-5 z-[210] flex justify-center px-4",
              contained ? "absolute" : "fixed",
            )}
          >
            <div className="flex max-w-[92vw] items-center gap-2.5 rounded-full bg-black/22 px-3 py-2 text-white shadow-[0_8px_28px_rgba(0,0,0,0.35)] backdrop-blur">
              {resolved.showLogo && settings?.logo ? (
                <img
                  src={String(settings.logo)}
                  alt=""
                  className="h-8 w-8 rounded-full object-cover ring-1 ring-white/40"
                />
              ) : null}
              {resolved.text ? (
                <span className="max-w-[68vw] truncate text-sm font-semibold tracking-wide text-white/95">{resolved.text}</span>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </Suspense>
  );
}

/**
 * Full-screen viewport loaders (including `cloche` / clay cover).
 */
export default function PageLoaderHost(props) {
  const { settings, templateId, contained = false } = props;
  const clientReady = useSyncExternalStore(
    subscribeClientReady,
    getClientReadySnapshot,
    getClientReadyServerSnapshot,
  );
  const extras = settings?.extras;
  const resolved = useMemo(() => resolvePageLoader(extras, templateId), [extras, templateId]);
  const routePath = typeof window !== "undefined" ? window.location.pathname || "/" : "/";
  const loaderScopeKey = `${templateId || "template"}::${resolved.id}::${routePath}`;
  const storageKeys = useMemo(
    () => ({
      seen: `safrah:loader:seen:${loaderScopeKey}`,
      last: `safrah:loader:last:${loaderScopeKey}`,
    }),
    [loaderScopeKey],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(ROUTE_MEMORY_KEY, routePath);
    } catch {
      // Ignore session storage errors.
    }
  }, [routePath]);

  const runKey = contained
    ? [
        loaderScopeKey,
        resolved.id,
        resolved.enabled,
        resolved.speed,
        resolved.durationMs,
        resolved.intensity,
        resolved.variant,
        resolved.colorMode,
        resolved.customColor,
        resolved.showLogo,
        resolved.text,
      ].join("|")
    : loaderScopeKey;

  return (
    <PageLoaderHostRun
      key={runKey}
      {...props}
      resolved={resolved}
      routePath={routePath}
      storageKeys={storageKeys}
      clientReady={clientReady}
    />
  );
}
