"use client";

/**
 * Soft web-update reload: compare a build stamp; when it changes, reload once.
 * Uses NEXT_PUBLIC_APP_BUILD or a lightweight /app/version.json endpoint when present.
 */

const STORAGE_KEY = "tawlah_app_ui_build";

export async function checkAndReloadIfStale(opts = {}) {
  if (typeof window === "undefined") return { reloaded: false };
  const intervalMs = Number(opts.intervalMs) || 5 * 60 * 1000;

  async function readRemoteBuild() {
    const envBuild = process.env.NEXT_PUBLIC_APP_BUILD || process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA || "";
    try {
      const res = await fetch(`/app/version.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        return String(json?.build || json?.version || envBuild || "");
      }
    } catch {
      /* fall through */
    }
    return String(envBuild || "");
  }

  async function tick() {
    const remote = await readRemoteBuild();
    if (!remote) return;
    let local = "";
    try {
      local = window.localStorage.getItem(STORAGE_KEY) || "";
    } catch {
      local = "";
    }
    if (!local) {
      try {
        window.localStorage.setItem(STORAGE_KEY, remote);
      } catch {
        /* ignore */
      }
      return;
    }
    if (local !== remote) {
      try {
        window.localStorage.setItem(STORAGE_KEY, remote);
      } catch {
        /* ignore */
      }
      window.location.reload();
    }
  }

  tick();
  const id = window.setInterval(tick, intervalMs);
  return () => window.clearInterval(id);
}
