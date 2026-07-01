"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

function ArrowIcon({ className }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden>
      <path
        d="M5 10h10m0 0l-3.5-3.5M15 10l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExternalIcon({ className }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden>
      <path
        d="M11 3h6v6M17 3l-8.5 8.5M7 5H4a1 1 0 00-1 1v10a1 1 0 001 1h10a1 1 0 001-1v-3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function partnerInitials(name) {
  return (
    String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "—"
  );
}

function prefetchMenuUrl(slug) {
  if (!slug || typeof document === "undefined") return;
  const selector = `link[rel="prefetch"][data-showcase-prefetch="${slug}"]`;
  if (document.querySelector(selector)) return;

  const link = document.createElement("link");
  link.rel = "prefetch";
  link.href = `${window.location.origin}/${encodeURIComponent(slug)}`;
  link.setAttribute("data-showcase-prefetch", slug);
  document.head.appendChild(link);
}

function PartnerLogo({ name, logoUrl, isActive, index }) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(logoUrl) && !failed;

  useEffect(() => {
    setFailed(false);
  }, [logoUrl]);

  if (showImage) {
    return (
      <div
        className={cn(
          "flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border bg-mist/50 p-1.5 transition",
          isActive ? "border-brand/20 shadow-sm" : "border-black/5",
        )}
      >
        <img
          src={logoUrl}
          alt=""
          onError={() => setFailed(true)}
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition",
        isActive ? "bg-brand text-white shadow-sm" : "bg-brand/10 text-brand",
      )}
    >
      {partnerInitials(name) || String(index + 1).padStart(2, "0")}
    </div>
  );
}

function MenuPhonePreviewInner({ slug, name, isAr }) {
  const [loaded, setLoaded] = useState(false);
  const menuUrl = useMemo(() => {
    if (!slug || typeof window === "undefined") return "";
    return `${window.location.origin}/${encodeURIComponent(slug)}`;
  }, [slug]);

  useEffect(() => {
    setLoaded(false);
  }, [slug]);

  useEffect(() => {
    if (slug) prefetchMenuUrl(slug);
  }, [slug]);

  return (
    <div className="relative mx-auto w-full max-w-[280px] sm:max-w-[300px] lg:max-w-[300px]">
      <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-brand/10 via-transparent to-brand/5 blur-2xl" aria-hidden />

      <div className="relative mx-auto aspect-[9/18.5] w-full rounded-[2.25rem] border-[5px] border-zinc-900 bg-zinc-950 p-[0.35rem] shadow-[0_20px_50px_rgba(17,19,21,0.18)]">
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[1.9rem] bg-white">
          <div className="absolute left-1/2 top-2 z-20 h-3 w-16 -translate-x-1/2 rounded-full bg-zinc-950" aria-hidden />

          <div className="flex items-center justify-between border-b border-black/5 bg-mist/30 px-4 pb-2 pt-7">
            <span className="truncate text-[10px] font-semibold text-ink">{name}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-emerald-600">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 motion-reduce:animate-none" />
              Live
            </span>
          </div>

          <div className="relative min-h-0 flex-1 bg-white">
            <div
              className={cn(
                "absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-white transition-opacity duration-300",
                loaded ? "pointer-events-none opacity-0" : "opacity-100",
              )}
            >
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand motion-reduce:animate-none" />
              <p className="text-[10px] text-ash">{isAr ? "جاري التحميل…" : "Loading…"}</p>
            </div>

            {menuUrl ? (
              <iframe
                key={slug}
                title={name}
                src={menuUrl}
                onLoad={() => setLoaded(true)}
                className={cn(
                  "h-full w-full border-0 bg-white transition-opacity duration-300 motion-reduce:transition-none",
                  loaded ? "opacity-100" : "opacity-0",
                )}
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
              />
            ) : null}
          </div>

          <div className="flex items-center justify-center border-t border-black/5 bg-mist/20 py-1.5">
            <div className="h-1 w-10 rounded-full bg-zinc-300" aria-hidden />
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuPhonePreview({ slug, name, isAr }) {
  return <MenuPhonePreviewInner key={slug} slug={slug} name={name} isAr={isAr} />;
}

/**
 * @param {object} props
 * @param {Array<{ id: string; slug: string; name: string; logoUrl?: string | null }>} props.partners
 * @param {boolean} [props.loading]
 */
export function ShowcaseMenusSection({ partners = [], loading = false }) {
  const { t, dir, isAr } = useI18n();
  const items = partners.slice(0, 3);
  const hasAny = items.length > 0;
  const [activeId, setActiveId] = useState(null);
  const resolvedActiveId = useMemo(() => {
    if (items.some((m) => m.id === activeId)) return activeId;
    return items[0]?.id ?? null;
  }, [items, activeId]);

  const activeMenu = items.find((m) => m.id === resolvedActiveId) ?? items[0] ?? null;

  const handleCardHover = useCallback((slug) => {
    if (slug) prefetchMenuUrl(slug);
  }, []);

  return (
    <section
      id="showcase"
      className="relative scroll-mt-24 overflow-hidden border-t border-black/5 bg-gradient-to-b from-mist/50 via-white to-mist/30 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      dir={dir}
    >
      <div className="pointer-events-none absolute -end-24 top-10 h-64 w-64 rounded-full bg-brand/5 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -start-16 bottom-0 h-48 w-48 rounded-full bg-brand/8 blur-3xl" aria-hidden />

      <div className="relative mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-start">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            <span className="h-1 w-6 rounded-full bg-brand" aria-hidden />
            {t("landing.showcase.livePreview")}
          </p>
          <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {t("landing.showcase.title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ash sm:text-[15px]">{t("landing.showcase.sub")}</p>
          <p className="mt-2 text-xs font-medium text-ash/80">{t("landing.showcase.curatedNote")}</p>
          <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-brand/80 lg:mx-0" aria-hidden />
        </div>

        {loading ? (
          <div className="mt-10 rounded-3xl border border-black/5 bg-white/70 p-6 shadow-soft lg:p-8">
            <div className="grid gap-6 lg:grid-cols-[minmax(280px,1fr)_minmax(300px,420px)] lg:items-center lg:gap-8">
              <div className="flex gap-3 overflow-hidden lg:flex-col lg:space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-20 min-w-[85%] shrink-0 animate-pulse rounded-2xl border border-black/5 bg-mist/30 lg:min-w-0" />
                ))}
              </div>
              <div className="mx-auto aspect-[9/18.5] w-full max-w-[300px] animate-pulse rounded-[2.25rem] border border-black/5 bg-mist/30" />
            </div>
          </div>
        ) : hasAny ? (
          <div className="mt-10 rounded-3xl border border-black/5 bg-white/70 p-5 shadow-soft sm:p-6 lg:p-8">
            <div className="grid gap-8 lg:grid-cols-[minmax(280px,1fr)_minmax(300px,420px)] lg:items-center lg:gap-8">
              <div
                className="-mx-1 flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:flex-col lg:gap-3 lg:overflow-visible lg:pb-0"
                role="tablist"
                aria-label={t("landing.showcase.selectMenu")}
              >
                {items.map((m, i) => {
                  const isActive = activeMenu?.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveId(m.id)}
                      onMouseEnter={() => handleCardHover(m.slug)}
                      onFocus={() => handleCardHover(m.slug)}
                      className={cn(
                        "group relative flex min-w-[85%] shrink-0 snap-center items-center gap-4 rounded-2xl border p-4 text-start transition-all duration-200 sm:min-w-[72%] lg:min-w-0 lg:w-full",
                        isActive
                          ? "border-brand/40 bg-white shadow-[0_8px_30px_rgba(220,37,33,0.08)] ring-1 ring-brand/15 lg:scale-[1.01]"
                          : "border-black/8 bg-white/90 hover:border-brand/25 hover:bg-white hover:shadow-soft",
                      )}
                    >
                      {isActive ? (
                        <span className="absolute inset-y-3 start-0 w-1 rounded-full bg-brand" aria-hidden />
                      ) : null}

                      <PartnerLogo name={m.name} logoUrl={m.logoUrl} isActive={isActive} index={i} />

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-semibold text-ink">{m.name}</h3>
                        <p className={cn("mt-0.5 text-xs transition", isActive ? "text-brand" : "text-ash")}>
                          {isActive ? t("landing.showcase.livePreview") : t("landing.showcase.open")}
                        </p>
                      </div>

                      <ArrowIcon
                        className={cn(
                          "h-5 w-5 shrink-0 transition",
                          isActive ? "text-brand" : "text-ash/50 group-hover:text-brand",
                          "rtl:rotate-180",
                        )}
                      />
                    </button>
                  );
                })}

                {activeMenu ? (
                  <Link
                    href={`/${activeMenu.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden min-w-0 items-center gap-2 rounded-xl px-2 py-2 text-sm font-semibold text-brand transition hover:gap-3 hover:text-brand/80 lg:inline-flex"
                  >
                    <span>{t("landing.showcase.viewFull")}</span>
                    <ExternalIcon className="h-4 w-4" />
                  </Link>
                ) : null}
              </div>

              <div className="relative flex flex-col items-center">
                {activeMenu ? (
                  <>
                    <div
                      className="pointer-events-none absolute -start-6 top-1/2 hidden h-px w-12 -translate-y-1/2 bg-gradient-to-r from-brand/40 to-transparent lg:block rtl:bg-gradient-to-l rtl:from-brand/40 rtl:to-transparent"
                      aria-hidden
                    />
                    <MenuPhonePreview slug={activeMenu.slug} name={activeMenu.name} isAr={isAr} />
                    <Link
                      href={`/${activeMenu.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex w-full max-w-[300px] items-center justify-center gap-2 rounded-full border border-brand/25 bg-brand px-5 py-3 text-sm font-semibold text-white shadow-md shadow-brand/20 transition hover:-translate-y-0.5 hover:bg-brand/90 hover:shadow-lg sm:w-auto"
                    >
                      <span>{t("landing.showcase.open")}</span>
                      <ArrowIcon className="h-4 w-4 rtl:rotate-180" />
                    </Link>
                    <Link
                      href={`/${activeMenu.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:gap-3 hover:text-brand/80 lg:hidden"
                    >
                      <span>{t("landing.showcase.viewFull")}</span>
                      <ExternalIcon className="h-4 w-4" />
                    </Link>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-8 max-w-lg text-center text-sm leading-relaxed text-ash lg:text-start">
            {t("landing.showcase.hint")}
          </p>
        )}
      </div>
    </section>
  );
}
