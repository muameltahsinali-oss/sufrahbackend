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
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border bg-white p-1.5",
          isActive ? "border-brand/25" : "border-black/8",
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
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
        isActive ? "bg-brand text-white" : "bg-mist text-brand",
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
    <div className="mx-auto w-full max-w-[280px] sm:max-w-[300px] lg:max-w-[300px]">
      <div className="mx-auto aspect-[9/18.5] w-full rounded-[2rem] border-[4px] border-zinc-800 bg-zinc-900 p-[0.3rem] shadow-[0_12px_40px_rgba(17,19,21,0.12)]">
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[1.65rem] bg-white">
          <div className="absolute left-1/2 top-2 z-20 h-2.5 w-14 -translate-x-1/2 rounded-full bg-zinc-900" aria-hidden />

          <div className="flex items-center justify-between border-b border-black/5 bg-mist/40 px-3.5 pb-2 pt-6">
            <span className="truncate text-[10px] font-medium text-ink">{name}</span>
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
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
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-black/10 border-t-brand motion-reduce:animate-none" />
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

          <div className="flex items-center justify-center border-t border-black/5 bg-mist/30 py-1.5">
            <div className="h-1 w-9 rounded-full bg-zinc-300" aria-hidden />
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
      className="scroll-mt-24 border-t border-black/5 bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      dir={dir}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-start">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            {t("landing.showcase.livePreview")}
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {t("landing.showcase.title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ash sm:text-[15px]">{t("landing.showcase.sub")}</p>
          <p className="mt-2 text-xs text-ash/80">{t("landing.showcase.curatedNote")}</p>
        </div>

        {loading ? (
          <div className="mt-10 rounded-2xl border border-black/6 bg-paper p-6 lg:p-8">
            <div className="grid gap-6 lg:grid-cols-[minmax(280px,1fr)_minmax(300px,420px)] lg:items-center lg:gap-10">
              <div className="flex gap-3 overflow-hidden lg:flex-col lg:space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-[4.5rem] min-w-[85%] shrink-0 animate-pulse rounded-xl border border-black/5 bg-mist/40 lg:min-w-0" />
                ))}
              </div>
              <div className="mx-auto aspect-[9/18.5] w-full max-w-[300px] animate-pulse rounded-[2rem] border border-black/5 bg-mist/40" />
            </div>
          </div>
        ) : hasAny ? (
          <div className="mt-10 rounded-2xl border border-black/6 bg-paper p-5 sm:p-6 lg:p-8">
            <div className="grid gap-8 lg:grid-cols-[minmax(280px,1fr)_minmax(300px,420px)] lg:items-center lg:gap-10">
              <div
                className="-mx-1 flex gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:flex-col lg:gap-2.5 lg:overflow-visible lg:pb-0"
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
                        "group relative flex min-w-[85%] shrink-0 snap-center items-center gap-3.5 rounded-xl border p-3.5 text-start transition-colors duration-150 sm:min-w-[72%] lg:min-w-0 lg:w-full",
                        isActive
                          ? "border-brand/30 bg-white"
                          : "border-black/8 bg-white hover:border-black/12 hover:bg-white",
                      )}
                    >
                      {isActive ? (
                        <span className="absolute inset-y-3 start-0 hidden w-0.5 rounded-full bg-brand lg:block" aria-hidden />
                      ) : null}

                      <PartnerLogo name={m.name} logoUrl={m.logoUrl} isActive={isActive} index={i} />

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-[15px] font-semibold text-ink">{m.name}</h3>
                        <p className={cn("mt-0.5 text-xs", isActive ? "text-brand" : "text-ash")}>
                          {isActive ? t("landing.showcase.livePreview") : t("landing.showcase.open")}
                        </p>
                      </div>

                      <ArrowIcon
                        className={cn(
                          "h-4 w-4 shrink-0 text-ash/40 transition-colors group-hover:text-brand",
                          isActive && "text-brand",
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
                    className="hidden min-w-0 items-center gap-1.5 rounded-lg px-1 py-2 text-sm font-medium text-brand transition-colors hover:text-brand/80 lg:inline-flex"
                  >
                    <span>{t("landing.showcase.viewFull")}</span>
                    <ExternalIcon className="h-3.5 w-3.5" />
                  </Link>
                ) : null}
              </div>

              <div className="flex flex-col items-center">
                {activeMenu ? (
                  <>
                    <MenuPhonePreview slug={activeMenu.slug} name={activeMenu.name} isAr={isAr} />
                    <Link
                      href={`/${activeMenu.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex w-full max-w-[300px] items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand/90 sm:w-auto"
                    >
                      <span>{t("landing.showcase.open")}</span>
                      <ArrowIcon className="h-4 w-4 rtl:rotate-180" />
                    </Link>
                    <Link
                      href={`/${activeMenu.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand transition-colors hover:text-brand/80 lg:hidden"
                    >
                      <span>{t("landing.showcase.viewFull")}</span>
                      <ExternalIcon className="h-3.5 w-3.5" />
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
