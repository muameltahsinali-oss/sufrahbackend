"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import SectionShell from "../../components/menu/builder/SectionShell";
import EditableText from "../../components/menu/builder/EditableText";

const DEFAULT_NEON = "#22D3EE";
const DEFAULT_ION = "#A78BFA";

function formatPrice(value) {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "—";
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(num);
}

function normalizePhone(s) {
  return String(s ?? "").trim();
}

function normalizeWaNumber(s) {
  return normalizePhone(s).replace(/[^\d]/g, "");
}

function initials(name) {
  const s = String(name || "").trim();
  return (s[0] || "M").toUpperCase();
}

function flatItems(categories) {
  const out = [];
  for (const c of categories ?? []) {
    for (const it of c.items ?? []) out.push({ ...it, id: String(it.id), categoryName: c.name });
  }
  return out;
}

function hasItemCustomization(item) {
  const groups = Array.isArray(item?.option_groups) ? item.option_groups : [];
  return groups.some((group) => {
    const kind = String(group?.kind || "option");
    if (kind === "option") return (group?.options ?? []).length > 0;
    if (kind === "preference") {
      const inputType = String(group?.preference_input_type || "single");
      if (inputType === "text") return true;
      return (group?.options ?? []).length > 0;
    }
    return false;
  });
}

/**
 * Cinematic backdrop: mesh lights, perspective grid, star field, micro-noise.
 * `overlayOnly`: when hero has a cover photo underneath — skip solid base & heavy vignette so the image shows through.
 */
const SpaceBackdrop = memo(function SpaceBackdrop({ motionOn, overlayOnly = false }) {
  const stars = useMemo(
    () =>
      Array.from({ length: overlayOnly ? 28 : 44 }, (_, i) => ({
        top: `${((i * 41) % 100) + (i % 6) * 0.15}%`,
        left: `${((i * 67) % 100) + (i % 4) * 0.12}%`,
        s: i % 5 === 0 ? 2 : 1,
        o: overlayOnly ? 0.08 + (i % 11) * 0.05 : 0.12 + (i % 11) * 0.06,
        tw: i % 11 === 0,
      })),
    [overlayOnly],
  );

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 isolate overflow-hidden",
        overlayOnly ? "z-[2]" : "z-0",
      )}
      aria-hidden
    >
      {/* Base depth — hidden when cover image is the real background */}
      {!overlayOnly ? (
        <div
          className="absolute inset-0"
          style={{
            background: `
            radial-gradient(ellipse 120% 80% at 50% -30%, color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 22%, transparent), transparent 55%),
            radial-gradient(ellipse 90% 60% at 100% 20%, color-mix(in srgb, var(--safrah-accent, ${DEFAULT_ION}) 18%, transparent), transparent 50%),
            radial-gradient(ellipse 70% 50% at 0% 80%, color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 10%, transparent), transparent 45%),
            var(--safrah-secondary, #030712)
          `,
          }}
        />
      ) : null}

      {/* Perspective floor grid */}
      <div
        className={cn(
          "absolute -bottom-[20%] left-[-20%] right-[-20%] h-[65%] origin-bottom transform-gpu [perspective:800px] [transform:rotateX(68deg)]",
          motionOn && "safrah-space-grid-pan",
          overlayOnly ? "opacity-[0.14]" : "opacity-[0.22]",
        )}
        style={{
          background: `
            linear-gradient(to bottom, transparent 0%, rgba(34,211,238,0.06) 100%),
            repeating-linear-gradient(90deg, transparent, transparent 47px, rgba(255,255,255,0.06) 47px, rgba(255,255,255,0.06) 48px),
            repeating-linear-gradient(0deg, transparent, transparent 47px, rgba(255,255,255,0.04) 47px, rgba(255,255,255,0.04) 48px)
          `,
          maskImage: "linear-gradient(to bottom, transparent, black 25%)",
        }}
      />

      {/* Soft aurora blobs */}
      <div
        className={cn(
          "absolute -left-[20%] top-[10%] h-[55%] w-[70%] transform-gpu rounded-full blur-[72px]",
          motionOn && "will-change-transform safrah-space-nebula-drift",
          overlayOnly ? "opacity-[0.18]" : "opacity-[0.35]",
        )}
        style={{
          background: `radial-gradient(ellipse at center, color-mix(in srgb, var(--safrah-ion) 50%, transparent), transparent 65%)`,
        }}
      />
      <div
        className={cn(
          "absolute -right-[15%] bottom-[5%] h-[50%] w-[60%] transform-gpu rounded-full blur-[64px]",
          motionOn && "will-change-transform safrah-space-aurora-drift",
          overlayOnly ? "opacity-[0.15]" : "opacity-[0.28]",
        )}
        style={{
          background: `radial-gradient(ellipse at center, color-mix(in srgb, var(--safrah-neon) 45%, transparent), transparent 62%)`,
        }}
      />

      {/* Drifting star texture layer */}
      <div
        className={cn(
          "transform-gpu",
          overlayOnly ? "opacity-[0.28]" : "opacity-[0.45]",
          motionOn && "will-change-[background-position] safrah-space-star-drift",
        )}
        style={{
          backgroundImage: `radial-gradient(1.5px 1.5px at 8% 12%, rgba(255,255,255,0.95), transparent),
            radial-gradient(1px 1px at 72% 38%, rgba(255,255,255,0.85), transparent),
            radial-gradient(1.2px 1.2px at 44% 88%, color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 75%, transparent), transparent),
            radial-gradient(1px 1px at 91% 64%, color-mix(in srgb, var(--safrah-accent, ${DEFAULT_ION}) 70%, transparent), transparent)`,
          backgroundSize: "130% 130%",
        }}
      />

      {stars.map((st, i) => (
        <div
          key={i}
          className={cn(
            "absolute rounded-full bg-cyan-100/90 shadow-[0_0_6px_rgba(34,211,238,0.35)]",
            st.tw && motionOn && "safrah-space-twinkle",
          )}
          style={{
            top: st.top,
            left: st.left,
            width: st.s,
            height: st.s,
            opacity: st.o,
            animationDelay: st.tw ? `${(i % 10) * 0.35}s` : undefined,
          }}
        />
      ))}

      {/* Vignette — lighter on photo background */}
      <div
        className="absolute inset-0"
        style={{
          background: overlayOnly
            ? "radial-gradient(ellipse 90% 80% at 50% 50%, transparent 25%, rgba(11,15,26,0.55) 100%)"
            : "radial-gradient(ellipse 85% 75% at 50% 45%, transparent 30%, rgba(3,7,18,0.85) 100%)",
        }}
      />

      {/* Film grain — low octaves + low opacity to limit GPU cost */}
      <div
        className={cn("absolute inset-0 mix-blend-overlay", overlayOnly ? "opacity-[0.04]" : "opacity-[0.028]")}
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
});

function Reveal({ children, motionOn, className }) {
  const ref = useRef(null);
  const [on, setOn] = useState(!motionOn);

  useEffect(() => {
    if (!motionOn) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setOn(true);
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [motionOn]);

  return (
    <div
      ref={ref}
      className={cn(
        "transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        on || !motionOn ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

function GlowingDivider() {
  return (
    <div className="relative py-12 md:py-16" aria-hidden>
      <div className="mx-auto flex max-w-2xl items-center gap-4 px-4">
        <div
          className="h-px flex-1 bg-gradient-to-r from-transparent to-transparent"
          style={{
            backgroundImage: `linear-gradient(90deg, transparent, color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 45%, transparent), transparent)`,
            boxShadow: `0 0 16px color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 35%, transparent)`,
          }}
        />
        <div
          className="h-2 w-2 rotate-45 rounded-sm border bg-white/10"
          style={{
            borderColor: `color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 55%, transparent)`,
            boxShadow: `0 0 12px color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 45%, transparent)`,
          }}
        />
        <div
          className="h-px flex-1 bg-gradient-to-r from-transparent to-transparent"
          style={{
            backgroundImage: `linear-gradient(90deg, transparent, color-mix(in srgb, var(--safrah-accent, ${DEFAULT_ION}) 40%, transparent), transparent)`,
            boxShadow: `0 0 14px color-mix(in srgb, var(--safrah-accent, ${DEFAULT_ION}) 32%, transparent)`,
          }}
        />
      </div>
    </div>
  );
}

/** HUD-style glass panel */
function GlassPanel({ children, className, accent = "cyan" }) {
  const accentClass =
    accent === "violet"
      ? "before:bg-gradient-to-r before:from-transparent before:via-violet-400/55 before:to-transparent"
      : "before:bg-gradient-to-r before:from-transparent before:via-cyan-400/50 before:to-transparent";
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-white/[0.07] to-white/[0.02] shadow-[0_24px_80px_-32px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.06)] backdrop-blur-xl",
        "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px",
        accentClass,
        className,
      )}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br from-cyan-500/10 to-transparent blur-3xl" />
      {children}
    </div>
  );
}

function ItemCardChrome({ children, unavailable, anim, layoutGrid }) {
  return (
    <div
      className={cn(
        "group/item relative overflow-hidden rounded-[1.35rem]",
        "border border-white/[0.07] bg-gradient-to-b from-white/[0.06] to-white/[0.015]",
        "shadow-[0_4px_40px_-12px_rgba(0,0,0,0.9),inset_0_1px_0_0_rgba(255,255,255,0.05)]",
        "backdrop-blur-xl transition-[transform,box-shadow,border-color] duration-500 ease-out",
        anim &&
          "hover:-translate-y-1.5 hover:border-[color:color-mix(in_srgb,var(--safrah-primary)_32%,transparent)] hover:shadow-[0_20px_60px_-24px_color-mix(in_srgb,var(--safrah-primary)_22%,transparent)]",
        layoutGrid ? "flex flex-col" : "flex flex-row items-stretch gap-0",
        unavailable ? "opacity-50 saturate-50" : null,
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/item:opacity-100">
        <div
          className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-transparent"
          style={{
            background: `linear-gradient(to bottom right, color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 10%, transparent), transparent, color-mix(in srgb, var(--safrah-accent, ${DEFAULT_ION}) 12%, transparent))`,
          }}
        />
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent"
        style={{
          background: `linear-gradient(90deg, transparent, color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 38%, transparent), transparent)`,
        }}
      />
      {children}
    </div>
  );
}

export default function SpaceTemplate({ menu, categories, settings, runtime, builder }) {
  const sections = Array.isArray(settings?.sections) ? settings.sections : [];
  const coverTrim = String(settings?.cover || "").trim();
  const logo = String(settings?.logo || "");
  const showImages = Boolean(settings?.showImages);
  const layout = String(settings?.layout || "grid");

  const heroRef = useRef(null);
  const heroParallaxRef = useRef(null);
  const scrollParallaxRaf = useRef(0);
  const dockRef = useRef(null);
  const sectionRefs = useRef(new Map());
  const [activeCatId, setActiveCatId] = useState(() => String(categories?.[0]?.id || ""));
  const [reduceMotion, setReduceMotion] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const firstCategoryId = categories?.[0]?.id ? String(categories[0].id) : "";
  const currentCatId = activeCatId || firstCategoryId;
  const allItemsFlat = useMemo(() => flatItems(categories), [categories]);

  const motionOn = settings?.motion !== "off";
  const anim = motionOn && !reduceMotion;

  const heroWelcome = String(settings?.spaceHeroWelcome ?? "أهلاً بك على متن التجربة");
  const heroBrand = String(settings?.spaceHeroBrand ?? "سفرة · فضاء");
  const heroTitleLine1 = String(settings?.spaceHeroTitleLine1 ?? "استكشف");
  const heroTitleLine2 = String(settings?.spaceHeroTitleLine2 ?? "عالم القائمة");
  const heroLeadStored = String(settings?.spaceHeroLead ?? "").trim();
  const heroHint = String(settings?.spaceHeroHint ?? "مرر للأسفل لفتح القطاعات — قائمتك في المدار.");
  const heroCtaLabel = String(settings?.spaceHeroCtaLabel ?? "ابدأ الاستكشاف");
  const heroLeadPlaceholder = String(menu?.name || "طريقة جديدة لتجربة الطلب.");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fn = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  useEffect(() => {
    if (!anim) {
      if (heroParallaxRef.current) heroParallaxRef.current.style.transform = "";
      return;
    }
    const apply = () => {
      const y = Math.min(window.scrollY * 0.042, 56);
      const el = heroParallaxRef.current;
      if (el) el.style.transform = `translate3d(0, ${y}px, 0)`;
    };
    const onScroll = () => {
      if (scrollParallaxRaf.current) return;
      scrollParallaxRaf.current = requestAnimationFrame(() => {
        scrollParallaxRaf.current = 0;
        apply();
      });
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scrollParallaxRaf.current) cancelAnimationFrame(scrollParallaxRaf.current);
    };
  }, [anim]);

  const scrollToCategory = useCallback((id) => {
    const el = sectionRefs.current.get(String(id));
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveCatId(String(id));
    }
  }, []);

  const scrollToMenu = useCallback(() => {
    dockRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const orderingEnabled = Boolean(runtime?.orderingEnabled);
  const builderEnabled = Boolean(builder?.enabled);

  const neon = `var(--safrah-primary, ${DEFAULT_NEON})`;
  const ion = `var(--safrah-accent, ${DEFAULT_ION})`;

  const rootStyle = useMemo(
    () => ({
      backgroundColor: "var(--safrah-secondary, #030712)",
    }),
    [],
  );

  function renderBanner(props, sectionId) {
    const sk = sectionId || "banner";
    const title = String(props?.title || "إشارة");
    const subtitle = String(props?.subtitle || "");
    const ctaLabel = String(props?.ctaLabel || "").trim();
    const ctaHref = String(props?.ctaHref || "").trim();

    return (
      <Reveal motionOn={anim}>
        <GlassPanel className="p-6 sm:p-8" accent="violet">
          <div className="relative z-[1] flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 gap-4">
              <div className="hidden h-full min-h-[3rem] w-1 shrink-0 rounded-full bg-gradient-to-b from-cyan-400/80 to-violet-500/80 shadow-[0_0_20px_rgba(34,211,238,0.4)] sm:block" />
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-[0.55em] text-cyan-300/55">إشارة</div>
                <EditableText
                  enabled={builderEnabled}
                  value={title}
                  className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl"
                  onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
                />
                <EditableText
                  enabled={builderEnabled}
                  value={subtitle}
                  placeholder="أضف سطرًا..."
                  className="mt-2 max-w-xl text-sm leading-relaxed text-white/55"
                  onCommit={(v) => builder?.updateSectionProps?.(sk, { subtitle: String(v || "") })}
                />
              </div>
            </div>
            {ctaLabel && ctaHref ? (
              <a
                href={ctaHref}
                className="relative inline-flex h-12 shrink-0 items-center justify-center overflow-hidden rounded-full px-8 text-sm font-semibold text-[#030712] transition hover:brightness-110"
                style={{
                  background: `linear-gradient(135deg, ${neon}, color-mix(in srgb, ${ion} 70%, white))`,
                  boxShadow: `0 0 40px color-mix(in srgb, ${neon} 35%, transparent), inset 0 1px 0 rgba(255,255,255,0.35)`,
                }}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-40" />
                <EditableText
                  enabled={builderEnabled}
                  value={ctaLabel}
                  className="relative text-sm font-semibold text-[#030712]"
                  onCommit={(v) => builder?.updateSectionProps?.(sk, { ctaLabel: String(v || "") })}
                  as="span"
                />
              </a>
            ) : null}
          </div>
        </GlassPanel>
      </Reveal>
    );
  }

  function renderFeaturedItems(props, sectionId) {
    const sk = sectionId || "featuredItems";
    const title = String(props?.title || "الأصناف المميزة");
    const maxItems = Math.max(1, Math.min(24, Number(props?.maxItems || 6)));
    const wanted = Array.isArray(props?.itemIds) ? props.itemIds.map(String) : [];
    const byId = new Map(allItemsFlat.map((it) => [String(it.id), it]));
    const picked = wanted.length ? wanted.map((id) => byId.get(id)).filter(Boolean) : allItemsFlat.slice(0, maxItems);
    const final = picked.slice(0, maxItems);
    if (!final.length) return null;

    const isGrid = layout !== "list";

    return (
      <Reveal motionOn={anim}>
        <div>
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.5em] text-violet-300/50">مختارة</p>
              <EditableText
                enabled={builderEnabled}
                value={title}
                className="mt-1 bg-gradient-to-r from-white via-white to-cyan-200/80 bg-clip-text text-2xl font-semibold tracking-tight text-transparent sm:text-3xl"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
              />
            </div>
            <span className="font-mono text-[11px] text-white/35">{String(final.length).padStart(2, "0")} صنف</span>
          </div>
          <div className={isGrid ? "grid gap-6 sm:grid-cols-2 xl:grid-cols-3" : "space-y-4"}>
            {final.map((it) => {
              const unavailable = !it.available;
              const customizable = hasItemCustomization(it);
              const addBtn = orderingEnabled ? (
                isGrid ? (
                  <button
                    type="button"
                    onClick={() => runtime?.addToCart(String(it.id))}
                    disabled={unavailable}
                    className={cn(
                      "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl font-light leading-none text-[#0B0F1A]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50 disabled:opacity-40",
                      anim && "transition hover:scale-105 active:scale-95",
                    )}
                    style={{
                      background: `linear-gradient(145deg, color-mix(in srgb, ${ion} 85%, white), ${neon})`,
                      boxShadow: `0 0 22px color-mix(in srgb, ${ion} 45%, transparent), inset 0 1px 0 rgba(255,255,255,0.35)`,
                    }}
                    aria-label="إضافة إلى السلة"
                  >
                    {customizable ? "⋯" : "+"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => runtime?.addToCart(String(it.id))}
                    disabled={unavailable}
                    className={cn(
                      "inline-flex min-h-[40px] items-center justify-center rounded-full px-5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0B0F1A]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 disabled:opacity-40",
                      anim && "transition hover:brightness-110 active:scale-[0.98]",
                    )}
                    style={{
                      background: `linear-gradient(135deg, ${neon}, color-mix(in srgb, ${ion} 65%, white))`,
                      boxShadow: `0 0 20px color-mix(in srgb, ${neon} 28%, transparent)`,
                    }}
                  >
                    {customizable ? "تخصيص" : "إضافة"}
                  </button>
                )
              ) : null;

              return (
                <ItemCardChrome key={it.id} unavailable={unavailable} anim={anim} layoutGrid={isGrid}>
                  {isGrid && showImages ? (
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0a0f1c]">
                      <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-transparent to-transparent opacity-90" />
                      {it.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={String(it.image)}
                          alt=""
                          className="h-full w-full object-cover transition duration-700 ease-out group-hover/item:scale-[1.06] group-hover/item:brightness-110"
                          loading="lazy"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center font-mono text-3xl font-light text-white/15">{initials(it.name)}</div>
                      )}
                    </div>
                  ) : null}
                  <div className={cn("relative z-[1] flex min-w-0 flex-1 flex-col p-5", !isGrid && "flex-row items-center gap-4 py-4 pl-4 pr-5")}>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold uppercase tracking-wide text-white">{it.name}</div>
                      <div className="mt-2 inline-flex items-baseline gap-2">
                        <span className="font-mono text-lg tabular-nums tracking-tight text-cyan-200/95">{formatPrice(it.price)}</span>
                        {isGrid ? (
                          <span className="text-[10px] font-medium uppercase tracking-wider text-white/30">
                            {it.categoryName}
                            {customizable ? " · تخصيص" : ""}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className={cn("flex shrink-0", isGrid ? "justify-end pt-1" : "")}>{addBtn}</div>
                  </div>
                </ItemCardChrome>
              );
            })}
          </div>
        </div>
      </Reveal>
    );
  }

  function renderHero() {
    const hasCoverBg = Boolean(coverTrim);

    return (
      <div
        ref={heroRef}
        className="relative -mx-4 mb-2 min-h-[min(100svh,920px)] overflow-hidden px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
      >
        {/* Full-bleed cover = hero background (settings.cover only — never a bundled reference image) */}
        {hasCoverBg ? (
          <>
            <div className="absolute inset-0 z-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverTrim}
                alt=""
                className="h-full w-full object-cover object-center"
                decoding="async"
                fetchPriority="high"
              />
            </div>
            {/* Readability scrims (HUD-style darkening, keeps planet/space visible) */}
            <div className="absolute inset-0 z-[1] bg-[#0B0F1A]/55" />
            <div className="absolute inset-0 z-[1] bg-gradient-to-b from-[#0B0F1A]/90 via-[#0B0F1A]/25 to-[#0B0F1A]/88" />
            <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#0B0F1A]/65 via-transparent to-[#0B0F1A]/40" />
          </>
        ) : null}

        <SpaceBackdrop motionOn={anim} overlayOnly={hasCoverBg} />

        {/* CRT scanlines + cyber tint — static, cheap composite */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 z-[3] mix-blend-soft-light safrah-space-scanlines",
            hasCoverBg ? "opacity-[0.35]" : "opacity-[0.55]",
          )}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 z-[3] safrah-space-vignette-cyber opacity-70"
          aria-hidden
        />

        {/* Page HUD frame */}
        <div className="pointer-events-none absolute inset-0 z-[3] border border-cyan-400/20 sm:inset-x-1 sm:inset-y-2 sm:rounded-sm safrah-space-hud-edge" />
        <div className="pointer-events-none absolute left-2 top-2 z-[3] h-10 w-10 border-l-2 border-t-2 border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.25)] sm:left-4 sm:top-4 sm:h-12 sm:w-12" />
        <div className="pointer-events-none absolute bottom-2 right-2 z-[3] h-10 w-10 border-b-2 border-r-2 border-violet-400/45 shadow-[0_0_12px_rgba(167,139,250,0.2)] sm:bottom-4 sm:right-4 sm:h-12 sm:w-12" />

        <div className="relative z-[4] mx-auto flex min-h-[min(100svh,920px)] max-w-6xl flex-col justify-center pb-20 pt-28 sm:pb-24 sm:pt-32">
          <div className={cn("relative px-1", anim && "safrah-space-hero-in")}>
            <div ref={heroParallaxRef} className={cn("relative", anim && "will-change-transform")}>
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="inline-flex max-w-[min(100%,28rem)] items-center gap-3 rounded-full border border-cyan-400/20 bg-black/30 px-4 py-2 shadow-[0_0_24px_rgba(34,211,238,0.08)] backdrop-blur-md">
                <span className="safrah-space-pulse-dot relative flex h-2 w-2 shrink-0">
                  <span className="safrah-space-pulse-dot-inner absolute inline-flex h-full w-full rounded-full bg-cyan-400/55" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
                </span>
                <EditableText
                  enabled={builderEnabled}
                  value={heroWelcome}
                  placeholder="أهلاً بك"
                  className="min-w-0 text-[10px] font-semibold uppercase tracking-[0.4em] text-cyan-200/80"
                  onCommit={(v) => builder?.updateSettings?.({ spaceHeroWelcome: String(v || "") })}
                />
              </div>
              {logo ? (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-black/30 p-2 shadow-[0_0_32px_rgba(0,229,255,0.2)] backdrop-blur-md sm:h-[4.5rem] sm:w-[4.5rem]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logo} alt="" className="h-full w-full object-contain" />
                </div>
              ) : null}
            </div>

            <h1 className="mt-10 max-w-4xl text-balance sm:mt-12">
              <EditableText
                enabled={builderEnabled}
                value={heroBrand}
                  placeholder="العلامة · فضاء"
                className="block text-[11px] font-semibold uppercase tracking-[0.55em] text-cyan-300/90 sm:text-xs"
                onCommit={(v) => builder?.updateSettings?.({ spaceHeroBrand: String(v || "") })}
              />
              <EditableText
                enabled={builderEnabled}
                value={heroTitleLine1}
                  placeholder="استكشف"
                className="mt-6 block text-4xl font-semibold uppercase leading-[1.02] tracking-tight text-white drop-shadow-[0_0_40px_rgba(0,0,0,0.85)] sm:text-5xl md:text-6xl lg:text-7xl"
                onCommit={(v) => builder?.updateSettings?.({ spaceHeroTitleLine1: String(v || "") })}
              />
              <EditableText
                enabled={builderEnabled}
                value={heroTitleLine2}
                  placeholder="عالم القائمة"
                className="mt-1 block bg-clip-text text-4xl font-bold uppercase leading-[1.02] tracking-tight text-transparent sm:text-5xl md:text-6xl lg:text-7xl"
                style={{
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  backgroundImage: `linear-gradient(90deg, var(--safrah-primary, ${DEFAULT_NEON}), color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 55%, white), var(--safrah-accent, ${DEFAULT_ION}))`,
                  filter: "drop-shadow(0 0 28px color-mix(in srgb, var(--safrah-primary, #00e5ff) 38%, transparent))",
                }}
                onCommit={(v) => builder?.updateSettings?.({ spaceHeroTitleLine2: String(v || "") })}
              />
            </h1>

            <div className="mt-8 max-w-xl text-pretty text-base font-light leading-relaxed text-white/75 drop-shadow-md sm:text-lg">
              <EditableText
                enabled={builderEnabled}
                value={heroLeadStored}
                placeholder={heroLeadPlaceholder}
                className="text-pretty"
                onCommit={(v) => builder?.updateSettings?.({ spaceHeroLead: String(v || "") })}
              />
            </div>

            <div className="mt-2 max-w-lg text-sm leading-relaxed text-white/45">
              <EditableText
                enabled={builderEnabled}
                value={heroHint}
                  placeholder="نص توضيحي..."
                className="text-pretty text-sm leading-relaxed text-white/45"
                onCommit={(v) => builder?.updateSettings?.({ spaceHeroHint: String(v || "") })}
              />
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <div
                className="group relative inline-flex h-12 min-w-0 max-w-full items-center overflow-hidden rounded-full"
                style={{
                  background: `linear-gradient(135deg, var(--safrah-accent, ${DEFAULT_ION}) 0%, var(--safrah-primary, ${DEFAULT_NEON}) 100%)`,
                  boxShadow: `0 0 36px color-mix(in srgb, var(--safrah-primary, ${DEFAULT_NEON}) 42%, transparent), 0 0 60px color-mix(in srgb, var(--safrah-accent, ${DEFAULT_ION}) 28%, transparent), inset 0 1px 0 rgba(255,255,255,0.35)`,
                }}
              >
                <span className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-full">
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-700 group-hover:translate-x-full" />
                </span>
                <EditableText
                  enabled={builderEnabled}
                  value={heroCtaLabel}
                  placeholder="ابدأ الاستكشاف"
                  className="relative z-[1] min-w-0 flex-1 px-6 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0F1A]"
                  onCommit={(v) => builder?.updateSettings?.({ spaceHeroCtaLabel: String(v || "") })}
                />
                <button
                  type="button"
                  onClick={scrollToMenu}
                  className="relative z-[1] shrink-0 px-4 text-lg font-light leading-none text-[#0B0F1A] transition hover:bg-black/10"
                  aria-label="الانتقال إلى القائمة"
                >
                  +
                </button>
              </div>
              {menu?.phone ? (
                <a
                  href={`tel:${normalizePhone(menu.phone)}`}
                  className="inline-flex h-12 items-center rounded-full border border-white/20 bg-black/35 px-6 text-[11px] font-semibold uppercase tracking-wider text-white/85 backdrop-blur-md transition hover:bg-white/10"
                >
                  اتصال
                </a>
              ) : null}
              {menu?.whatsapp ? (
                <a
                  href={`https://wa.me/${normalizeWaNumber(menu.whatsapp)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-12 items-center rounded-full border border-white/20 bg-black/35 px-6 text-[11px] font-semibold uppercase tracking-wider text-white/85 backdrop-blur-md transition hover:bg-white/10"
                >
                  واتساب
                </a>
              ) : null}
            </div>

            {orderingEnabled ? (
              <button
                type="button"
                onClick={() => runtime?.setCheckoutOpen(true)}
                disabled={!runtime || runtime.cartLines.length === 0}
                className="relative z-[2] mt-12 hidden items-center gap-3 rounded-full border border-white/20 bg-black/40 px-6 py-3 text-sm font-medium text-white/95 backdrop-blur-md transition hover:bg-black/50 disabled:opacity-35 sm:inline-flex"
              >
                <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300/60">السلة</span>
                <span className="h-4 w-px bg-white/20" />
                <span>{runtime?.cartCount || 0}</span>
                <span className="text-white/40">·</span>
                <span className="font-mono tabular-nums">{formatPrice(runtime?.cartTotal || 0)}</span>
              </button>
            ) : (
              <span className="mt-12 hidden rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs font-medium text-white/45 sm:inline-flex">
                الطلب غير متاح
              </span>
            )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderCategories() {
    return (
      <>
        {categories.length > 0 ? (
          <div ref={dockRef} data-space-dock className="sticky top-3 z-30 mt-4">
            <div className="rounded-2xl border border-white/[0.08] bg-[#030712]/75 p-2 shadow-[0_8px_48px_-12px_rgba(0,0,0,0.9),inset_0_1px_0_0_rgba(255,255,255,0.05)] backdrop-blur-xl">
              <div className="flex snap-x snap-mandatory gap-1.5 overflow-x-auto px-1 pb-1 pt-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={() => heroRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="shrink-0 snap-start rounded-xl border border-transparent px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45 transition hover:text-white"
                >
                  البداية
                </button>
                {categories.map((c) => {
                  const id = String(c.id);
                  const active = id === currentCatId;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => scrollToCategory(id)}
                      className={cn(
                        "relative shrink-0 snap-start rounded-xl px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition",
                        active
                          ? "text-[#030712]"
                          : "border border-transparent text-white/50 hover:text-white/85",
                      )}
                      style={
                        active
                          ? {
                              background: `linear-gradient(135deg, color-mix(in srgb, ${neon} 88%, white), color-mix(in srgb, ${ion} 75%, cyan))`,
                              boxShadow: `0 0 0 1px rgba(255,255,255,0.2), 0 0 32px color-mix(in srgb, ${neon} 35%, transparent), inset 0 1px 0 rgba(255,255,255,0.35)`,
                            }
                          : undefined
                      }
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-14 space-y-20 md:space-y-24">
          {categories.map((cat, ci) => (
            <Reveal key={cat.id} motionOn={anim}>
              <section
                ref={(el) => {
                  if (!el) return;
                  sectionRefs.current.set(String(cat.id), el);
                }}
                className="scroll-mt-32"
              >
                <div className="mb-8 flex items-center gap-4">
                  <span className="font-mono text-[11px] text-cyan-500/50">{String(ci + 1).padStart(2, "0")}</span>
                  <div className="h-px flex-1 bg-gradient-to-r from-cyan-500/25 via-white/10 to-transparent" />
                  <h2 className="shrink-0 text-xs font-semibold uppercase tracking-[0.45em] text-white/80">{cat.name}</h2>
                  <div className="h-px flex-1 bg-gradient-to-l from-violet-500/20 via-white/10 to-transparent" />
                </div>

                <div
                  className={
                    layout === "list"
                      ? "space-y-4"
                      : "grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
                  }
                >
                  {(cat.items ?? []).map((it) => {
                    const id = String(it.id);
                    const unavailable = !it.available;
                    const customizable = hasItemCustomization(it);
                    const isGrid = layout !== "list";
                    const addBtn = orderingEnabled ? (
                      isGrid ? (
                        <button
                          type="button"
                          onClick={() => runtime?.addToCart(id)}
                          disabled={unavailable}
                          className={cn(
                            "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl font-light leading-none text-[#0B0F1A]",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/45 disabled:opacity-40",
                            anim && "transition hover:scale-105 active:scale-95",
                          )}
                          style={{
                            background: `linear-gradient(145deg, color-mix(in srgb, ${ion} 85%, white), ${neon})`,
                            boxShadow: `0 0 22px color-mix(in srgb, ${ion} 40%, transparent), inset 0 1px 0 rgba(255,255,255,0.35)`,
                          }}
                          aria-label="إضافة إلى السلة"
                        >
                          {customizable ? "⋯" : "+"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => runtime?.addToCart(id)}
                          disabled={unavailable}
                          className={cn(
                            "inline-flex min-h-[40px] items-center justify-center rounded-full px-5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#030712]",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/45 disabled:opacity-40",
                            anim && "transition hover:brightness-110 active:scale-[0.98]",
                          )}
                          style={{
                            background: `linear-gradient(135deg, ${neon}, color-mix(in srgb, ${ion} 65%, white))`,
                            boxShadow: `0 0 24px color-mix(in srgb, ${neon} 28%, transparent)`,
                          }}
                        >
                          {customizable ? "تخصيص" : "إضافة"}
                        </button>
                      )
                    ) : (
                      <span className="text-[10px] font-medium uppercase tracking-wider text-white/30">عرض</span>
                    );

                    return (
                      <ItemCardChrome key={id} unavailable={unavailable} anim={anim} layoutGrid={isGrid}>
                        {isGrid && showImages ? (
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0a0f1c]">
                            <div className="absolute inset-0 z-[1] bg-gradient-to-t from-[#030712] via-transparent to-transparent opacity-[0.92]" />
                            {it.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={String(it.image)}
                                alt=""
                                className="h-full w-full object-cover transition duration-700 group-hover/item:scale-[1.06] group-hover/item:brightness-110"
                                loading="lazy"
                              />
                            ) : (
                              <div className="grid h-full w-full place-items-center font-mono text-3xl font-light text-white/12">{initials(it.name)}</div>
                            )}
                          </div>
                        ) : null}

                        {isGrid ? (
                          <div className="relative z-[2] flex flex-1 flex-col p-5">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start gap-2">
                                <div className="min-w-0 truncate text-sm font-bold uppercase tracking-wide text-white">{it.name}</div>
                                {!it.available ? (
                                  <span className="shrink-0 rounded-md border border-red-400/25 bg-red-950/50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-red-300/90">
                                    نفد
                                  </span>
                                ) : null}
                              </div>
                              <div className="mt-2 font-mono text-base tabular-nums text-cyan-200/95">{formatPrice(it.price)}</div>
                              {customizable ? (
                                <div className="mt-1 text-[10px] font-medium uppercase tracking-widest text-white/35">التخصيص مطلوب</div>
                              ) : null}
                            </div>
                            <div className="mt-5 flex justify-end">{addBtn}</div>
                          </div>
                        ) : (
                          <div className="relative z-[2] flex w-full items-center gap-4 p-4">
                            {showImages ? (
                              <div className="relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-xl border border-white/[0.06] bg-[#0a0f1c]">
                                {it.image ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                                ) : (
                                  <div className="grid h-full w-full place-items-center text-sm font-mono text-white/20">{initials(it.name)}</div>
                                )}
                              </div>
                            ) : null}
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-bold uppercase tracking-wide text-white">{it.name}</div>
                              <div className="mt-0.5 font-mono text-sm tabular-nums text-cyan-200/90">{formatPrice(it.price)}</div>
                              {customizable ? (
                                <div className="mt-1 text-[10px] font-medium uppercase tracking-widest text-white/35">التخصيص مطلوب</div>
                              ) : null}
                            </div>
                            <div className="shrink-0">{addBtn}</div>
                          </div>
                        )}
                      </ItemCardChrome>
                    );
                  })}
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      </>
    );
  }

  function renderFooter() {
    return (
      <Reveal motionOn={anim}>
        <footer className="border-t border-white/[0.06] pt-16 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.55em] text-white/30">سفرة</p>
          <p className="mt-3 text-xs text-white/20">قالب الفضاء · تجربة قائمة غامرة</p>
        </footer>
      </Reveal>
    );
  }

  return (
    <div className="relative text-white antialiased" style={rootStyle}>
      <div className="relative mx-auto max-w-6xl px-4 pb-28 pt-1 sm:px-6 lg:px-8">
        {sections.length
          ? sections
              .filter((s) => s && s.enabled !== false)
              .map((s, idx) => {
                const content =
                  s.type === "hero"
                    ? renderHero()
                    : s.type === "banner"
                      ? renderBanner(s.props, s.id)
                      : String(s.type).toLowerCase() === "featureditems"
                        ? renderFeaturedItems(s.props, s.id)
                        : s.type === "categories"
                          ? (
                              <>
                                {idx > 0 ? <GlowingDivider /> : null}
                                {renderCategories()}
                              </>
                            )
                          : s.type === "footer"
                            ? renderFooter()
                            : null;

                if (!content) return null;

                return builderEnabled ? (
                  <SectionShell key={s.id} section={s} index={idx} builder={builder}>
                    {content}
                  </SectionShell>
                ) : (
                  <div key={s.id}>{content}</div>
                );
              })
          : (
              <>
                {renderHero()}
                <GlowingDivider />
                {renderBanner()}
                {renderFeaturedItems()}
                {renderCategories()}
                {renderFooter()}
              </>
            )}

        {runtime?.error ? (
          <div className="mt-10 rounded-2xl border border-red-400/25 bg-red-950/40 px-4 py-3 text-sm text-red-200 backdrop-blur-xl">
            {runtime.error}
          </div>
        ) : null}
        {runtime?.success ? (
          <div className="mt-10 rounded-2xl border border-emerald-400/20 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-100 backdrop-blur-xl">
            <div className="font-medium">تم استلام الطلب</div>
            <div className="mt-1 text-emerald-200/75">سيتم التأكيد قريباً.</div>
            {runtime.waLink ? (
              <a
                href={runtime.waLink}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-emerald-950"
              >
                واتساب
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
