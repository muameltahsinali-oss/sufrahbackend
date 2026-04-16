"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap, registerLandingGsap } from "../../lib/landing/gsapClient";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

/**
 * Cinematic split hero: left = device, right = copy (layout locked LTR; text dir follows locale).
 * GSAP: phone enters from left + settle; title/sub/CTA stagger; ambient layers drift slowly.
 */
export function HeroSection({ className }) {
  const { t, dir } = useI18n();
  const zoneRef = useRef(null);
  const auroraRef = useRef(null);
  const driftARef = useRef(null);
  const driftBRef = useRef(null);
  const phoneRef = useRef(null);
  const badgeRef = useRef(null);
  const titleRef = useRef(null);
  const subRef = useRef(null);
  const ctaRef = useRef(null);

  useLayoutEffect(() => {
    registerLandingGsap();
    const root = zoneRef.current;
    if (!root) return;

    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduced) {
        [phoneRef, badgeRef, titleRef, subRef, ctaRef].forEach((r) => {
          if (r?.current) gsap.set(r.current, { clearProps: "all", opacity: 1, x: 0, y: 0, scale: 1, rotation: 0 });
        });
        return;
      }

      const phone = phoneRef.current;
      const badge = badgeRef.current;
      const title = titleRef.current;
      const sub = subRef.current;
      const cta = ctaRef.current;

      if (phone) {
        gsap.set(phone, { opacity: 0, x: -72, scale: 0.94 });
      }
      if (badge) gsap.set(badge, { opacity: 0, y: 16 });
      if (title) gsap.set(title, { opacity: 0, y: 44 });
      if (sub) gsap.set(sub, { opacity: 0, y: 28 });
      if (cta) gsap.set(cta, { opacity: 0, y: 20 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.to(phone, {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 1.15,
        ease: "power3.out",
      });

      tl.to(
        badge,
        { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" },
        0.2,
      );

      tl.to(title, { opacity: 1, y: 0, duration: 0.95 }, 0.38);
      tl.to(sub, { opacity: 1, y: 0, duration: 0.78, ease: "power2.out" }, 0.52);
      tl.to(cta, { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" }, 0.72);

      const aurora = auroraRef.current;
      if (aurora) {
        gsap.fromTo(
          aurora,
          { y: 0 },
          {
            y: -32,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: 1.1,
            },
          },
        );
      }

      const da = driftARef.current;
      const db = driftBRef.current;
      if (da) {
        gsap.to(da, {
          x: 22,
          y: -16,
          duration: 10.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
      if (db) {
        gsap.to(db, {
          x: -18,
          y: 20,
          duration: 13,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const el = zoneRef.current;
    if (!el) return;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--mx", `${x * 18}px`);
      el.style.setProperty("--my", `${y * 13}px`);
    };
    const onLeave = () => {
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <section
      ref={zoneRef}
      className={cn(
        "safrah-hero-cinematic relative isolate overflow-hidden px-4 pb-28 pt-20 sm:px-6 sm:pb-36 sm:pt-24 lg:px-8 lg:pb-40 lg:pt-28",
        className,
      )}
      dir="ltr"
    >
      {/* Background stack */}
      <div
        ref={auroraRef}
        className="safrah-landing-aurora pointer-events-none absolute inset-0 opacity-[0.82] motion-reduce:transform-none"
        aria-hidden
      />
      <div
        ref={driftARef}
        className="pointer-events-none absolute -left-40 top-[-10%] h-[min(460px,60vw)] w-[min(460px,60vw)] rounded-full bg-violet-500/18 blur-3xl"
        aria-hidden
      />
      <div
        ref={driftBRef}
        className="pointer-events-none absolute -right-32 top-[20%] h-[min(400px,52vw)] w-[min(400px,52vw)] rounded-full bg-cyan-400/14 blur-3xl"
        aria-hidden
      />
      <div
        className="safrah-landing-blob pointer-events-none absolute -left-28 top-4 h-[min(420px,55vw)] w-[min(420px,55vw)] rounded-full bg-violet-400/16 blur-3xl"
        style={{ transform: "translate(var(--mx, 0px), var(--my, 0px))" }}
        aria-hidden
      />
      <div
        className="safrah-landing-blob pointer-events-none absolute -right-20 top-32 h-[min(380px,50vw)] w-[min(380px,50vw)] rounded-full bg-fuchsia-500/12 blur-3xl"
        style={{ transform: "translate(calc(var(--mx, 0px) * -0.5), calc(var(--my, 0px) * -0.42))" }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_30%_-10%,rgba(180,160,255,0.14),transparent_55%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_85%_60%,rgba(34,211,238,0.08),transparent_60%)]"
        aria-hidden
      />

      <div className="safrah-hero-bottom-fade pointer-events-none" aria-hidden />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-12 xl:gap-x-20">
        {/* LEFT — device */}
        <div className="order-1 flex justify-center lg:justify-start">
          <div className="safrah-float safrah-glass-device relative w-full max-w-[min(100%,340px)]">
            <div ref={phoneRef} className="relative will-change-transform">
              <div
                className={cn(
                  "relative motion-reduce:!transform-none",
                  "lg:[transform:perspective(1200px)_rotateY(-7deg)_rotateX(5deg)_rotateZ(-2deg)]",
                )}
              >
              <div
                className="pointer-events-none absolute -inset-12 rounded-[3.5rem] bg-gradient-to-tr from-violet-500/22 via-fuchsia-500/12 to-cyan-400/18 opacity-95 blur-3xl"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -inset-5 rounded-[2.85rem] bg-gradient-to-b from-white/[0.09] to-transparent opacity-45"
                aria-hidden
              />
              <div className="safrah-hero-device-shell relative rounded-[2.55rem] border border-white/[0.12] bg-zinc-950/50 p-[0.45rem] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.75)] backdrop-blur-xl">
                <div className="overflow-hidden rounded-[2.15rem] bg-gradient-to-b from-zinc-900/96 to-zinc-950 ring-1 ring-white/[0.05]">
                  <div className="relative flex h-12 items-center justify-between px-5 pt-1">
                    <span className="text-[10px] font-medium tabular-nums text-zinc-500">9:41</span>
                    <div
                      className="absolute left-1/2 top-2 h-5 w-[4.5rem] -translate-x-1/2 rounded-full bg-zinc-950/90 ring-1 ring-white/[0.06]"
                      aria-hidden
                    />
                    <div className="flex gap-1">
                      <span className="h-2.5 w-3 rounded-sm bg-zinc-700/80" aria-hidden />
                      <span className="h-2.5 w-3 rounded-sm bg-zinc-700/80" aria-hidden />
                    </div>
                  </div>
                  <div className="relative z-10 space-y-4 px-4 pb-7 pt-2 font-sans">
                    {/* Header: Restaurant Info */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
                          <span className="text-[14px]">☕</span>
                        </div>
                        <div>
                          <p className="text-[12px] font-semibold text-white/95">Aura Cafe</p>
                          <p className="text-[10px] text-white/60">Specialty Coffee</p>
                        </div>
                      </div>
                      <div className="flex h-6 px-2.5 items-center justify-center rounded-full bg-emerald-500/15 text-[9px] font-medium tracking-wide text-emerald-300 ring-1 ring-emerald-500/30 backdrop-blur-md uppercase">
                        <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                        Live
                      </div>
                    </div>

                    {/* Featured Item */}
                    <div className="group relative overflow-hidden rounded-[1.125rem] border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-transparent p-4 transition duration-500 hover:border-violet-500/30 hover:bg-white/[0.08]">
                      <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-violet-500/20 blur-2xl transition duration-500 group-hover:bg-cyan-400/20" aria-hidden />
                      <div className="relative flex justify-between gap-4">
                        <div className="flex-1">
                          <span className="inline-block rounded-md bg-white/10 px-1.5 py-0.5 text-[8px] font-semibold tracking-wider text-violet-200 uppercase">
                            Bestseller
                          </span>
                          <p className="mt-1.5 text-[13px] font-semibold text-white/95">V60 Pour Over</p>
                          <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-zinc-400">
                            Ethiopian Yirgacheffe, floral and bright notes with a clean, sweet finish.
                          </p>
                          <p className="mt-3 text-[13px] font-bold text-violet-300">$6.50</p>
                        </div>
                        <div className="flex h-20 w-20 shrink-0 transform items-center justify-center rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 shadow-inner ring-1 ring-white/10 transition duration-500 group-hover:scale-105 group-hover:rotate-2">
                          <span className="text-[2.5rem] drop-shadow-md">🫖</span>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button className="flex-1 rounded-lg bg-white/10 py-1.5 text-[11px] font-medium text-white transition hover:bg-white/15">
                          Details
                        </button>
                        <button className="flex-1 rounded-lg bg-violet-500 py-1.5 text-[11px] font-semibold text-white shadow-lg shadow-violet-500/25 transition hover:bg-violet-400">
                          Add to Cart
                        </button>
                      </div>
                    </div>

                    {/* Categories */}
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                      {["Espresso", "Pastries", "Cold Brew"].map((cat, i) => (
                        <div
                          key={cat}
                          className={cn(
                            "shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-medium transition cursor-pointer",
                            i === 0
                              ? "border-violet-500/40 bg-violet-500/20 text-violet-100 shadow-[0_0_12px_rgba(139,92,246,0.3)]"
                              : "border-white/10 bg-white/5 text-zinc-400 hover:text-zinc-200"
                          )}
                        >
                          {cat}
                        </div>
                      ))}
                    </div>

                    {/* List Items */}
                    <div className="space-y-2">
                      {[
                        { n: "Cortado", p: "$4.50", d: "Equal parts espresso & warm milk", e: "🥛" },
                        { n: "Almond Croissant", p: "$5.00", d: "Twice baked, sweet frangipane", e: "🥐" },
                      ].map((item, i) => (
                        <div
                          key={i}
                          className="group flex cursor-pointer items-center gap-3 rounded-[1rem] border border-white/[0.05] bg-white/[0.02] p-2.5 backdrop-blur-sm transition duration-300 hover:border-white/10 hover:bg-white/[0.05]"
                        >
                          <div className="flex h-[3.25rem] w-[3.25rem] shrink-0 transform items-center justify-center rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-900 shadow-inner ring-1 ring-white/[0.04] transition duration-300 group-hover:scale-105">
                            <span className="text-[1.35rem]">{item.e}</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-medium text-white/90">{item.n}</p>
                            <p className="truncate text-[10px] text-zinc-500">{item.d}</p>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1.5">
                            <p className="text-[11px] font-semibold text-zinc-300">{item.p}</p>
                            <button className="flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[12px] leading-none text-zinc-400 transition group-hover:border-violet-500/50 group-hover:bg-violet-500/20 group-hover:text-violet-200">
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Floating Elements attached to the phone for 3D effect */}
                  <div className="absolute -left-16 top-16 z-20 flex w-max animate-[safrahLandingFloat_6s_ease-in-out_infinite_reverse] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.08] p-3 shadow-2xl backdrop-blur-2xl">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-sm ring-1 ring-emerald-500/30">
                      🔔
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-white">Table 4 Ordered</p>
                      <p className="text-[9px] text-zinc-400">2x Cortado, 1x V60</p>
                    </div>
                  </div>
                  
                  <div className="absolute -right-12 bottom-20 z-20 flex w-max animate-[safrahLandingFloat_8s_ease-in-out_infinite] items-center gap-2.5 rounded-2xl border border-white/10 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 p-2.5 pr-4 shadow-2xl backdrop-blur-2xl">
                    <div className="flex shrink-0 -space-x-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                       <img className="inline-block h-6 w-6 rounded-full ring-2 ring-zinc-900 object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&h=64" alt="user" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                       <img className="inline-block h-6 w-6 rounded-full ring-2 ring-zinc-900 object-cover" src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=64&h=64" alt="user" />
                    </div>
                    <p className="text-[10px] font-medium text-white/90">20+ viewing now</p>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — copy (dir follows locale) */}
        <div
          className="order-2 flex min-w-0 flex-col justify-center text-center lg:text-start"
          dir={dir}
        >
          <div className="rounded-[1.75rem] border border-white/[0.07] bg-white/[0.03] px-6 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:px-8 sm:py-10 lg:rounded-2xl lg:py-12">
            <div ref={badgeRef} className="flex justify-center lg:justify-start">
              <span className="safrah-hero-badge">
                <span className="safrah-hero-badge-dot" aria-hidden />
                {t("landing.badge")}
              </span>
            </div>

            <h1
              ref={titleRef}
              className="safrah-hero-headline mt-8 text-balance text-4xl font-medium tracking-tight text-white sm:text-5xl lg:mt-9 lg:text-[2.65rem] lg:leading-[1.12] xl:text-[2.95rem]"
            >
              {t("landing.hero.headline")}
            </h1>

            <p
              ref={subRef}
              className="safrah-hero-sub mx-auto mt-6 max-w-lg text-pretty lg:mx-0"
            >
              {t("landing.hero.sub")}
            </p>

            <div ref={ctaRef} className="mt-10 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link href="/auth/register" className="safrah-cta-primary">
                {t("landing.hero.cta")}
              </Link>
              <a href="#showcase" className="safrah-cta-glass">
                {t("landing.nav.showcase")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
