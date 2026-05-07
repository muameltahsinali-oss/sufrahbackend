"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import Banner from "../_shared/parts/Banner";
import CategoryTabs from "../_shared/parts/CategoryTabs";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import SectionHeaderRow from "../_shared/parts/SectionHeaderRow";
import ItemCard from "../_shared/parts/ItemCard";
import NotificationsBell from "../_shared/parts/NotificationsBell";
import RestaurantProfileSheet from "../_shared/parts/RestaurantProfileSheet";
import OrderStatusSheet from "../_shared/parts/OrderStatusSheet";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";

export default function ClayRevealTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const layoutMode = String(settings?.layoutMode || "appfeed").toLowerCase();
  const categoryMode = String(settings?.categoryMode || "tabswithall").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};

  const [query, setQuery] = useState("");
  const [activeBottom, setActiveBottom] = useState("home");
  const [revealDone, setRevealDone] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const cartCount = Number(runtime?.cartCount || 0);
  const hasActiveOrder = Boolean(runtime?.lastOrderId);
  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);
  const homeRef = useRef(null);
  const featuredRef = useRef(null);
  const categoriesRef = useRef(null);
  const footerRef = useRef(null);

  const heroRootRef = useRef(null);
  const heroContentRef = useRef(null);
  const heroPillsRef = useRef(null);
  const heroCardsRef = useRef(null);
  const bottomNavRef = useRef(null);
  const overlayRef = useRef(null);
  const domeRef = useRef(null);
  const plateRef = useRef(null);
  const steamRef = useRef(null);

  const filteredCategories = useMemo(() => {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return categories || [];
    const out = [];
    for (const cat of categories || []) {
      const items = (cat?.items || []).filter((it) => String(it?.name || "").toLowerCase().includes(q));
      if (items.length > 0) out.push({ ...cat, items });
    }
    return out;
  }, [categories, query]);

  const tabsCategories = useMemo(() => {
    if (categoryMode !== "tabswithall") return filteredCategories;
    return [{ id: "__all__", name: "All", items: [] }, ...(filteredCategories || [])];
  }, [filteredCategories, categoryMode]);

  const searchEmpty = query && filteredCategories.length === 0;

  function smoothTo(ref, fallback = homeRef) {
    const target = ref?.current || fallback?.current || null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleBottomNav(event) {
    const key = typeof event === "string" ? event : String(event?.key || "");
    const target = typeof event === "string" ? event : String(event?.target || key);
    const t = target.toLowerCase();
    if (t === "home") smoothTo(homeRef);
    if (t === "popular") smoothTo(featuredRef, homeRef);
    if (t === "menu" || t === "cart") {
      if (runtime?.orderingEnabled && runtime?.setCheckoutOpen) {
        runtime.setCheckoutOpen(true);
      } else {
        smoothTo(categoriesRef, featuredRef);
      }
    }
    if (t === "account" || t === "profile") {
      setProfileOpen(true);
    }
    setActiveBottom(key);
  }

  function resolveHeroConfig(section) {
    const sectionProps = section?.props && typeof section.props === "object" ? section.props : {};
    return {
      title: String(sectionProps.title || extras.heroTitle || "Uncover Something Delicious"),
      searchEnabled: Boolean(sectionProps.searchEnabled ?? extras.searchEnabled ?? true),
    };
  }

  const heroReveal = Boolean(extras?.heroReveal ?? true);
  const revealStyleRaw = String(extras?.revealStyle || "cloche").toLowerCase();
  // Only "off" disables. Legacy values like "cloth-pull" or "video" persisted on
  // existing menus are coerced to the current cloche reveal so old menus still
  // get the new experience without a DB migration.
  const revealEnabled = revealStyleRaw !== "off";
  const revealSpeed = String(extras?.revealSpeed || "smooth").toLowerCase();

  // Reveal is only active when:
  //  - heroReveal is true
  //  - not in builder (editor must remain interactive)
  //  - reduced motion is not requested
  //  - reveal style is not "off"
  const overlayActive = heroReveal && !builderEnabled && revealEnabled && !revealDone;

  useLayoutEffect(() => {
    if (!heroReveal || builderEnabled) {
      setRevealDone(true);
      return undefined;
    }
    if (typeof window !== "undefined") {
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (reduce) {
        setRevealDone(true);
        return undefined;
      }
    }
    if (!revealEnabled) {
      setRevealDone(true);
      return undefined;
    }

    const root = heroRootRef.current;
    const overlay = overlayRef.current;
    const content = heroContentRef.current;
    const dome = domeRef.current;
    const steamGroup = steamRef.current;
    const pills = heroPillsRef.current;
    const cards = heroCardsRef.current;
    const bottom = bottomNavRef.current;
    if (!root || !overlay || !content || !dome) {
      setRevealDone(true);
      return undefined;
    }

    const dur = revealSpeed === "snappy" ? 1.0 : revealSpeed === "slow" ? 1.7 : 1.35;
    const stagger = revealSpeed === "snappy" ? 0.34 : revealSpeed === "slow" ? 0.55 : 0.42;
    const steamPaths = steamGroup ? Array.from(steamGroup.querySelectorAll(".cr-steam")) : [];
    const steamBlur = steamGroup ? steamGroup.querySelector(".cr-steam-blur") : null;
    const shine = dome ? dome.querySelector(".cr-dome-shine") : null;
    const shine2 = dome ? dome.querySelector(".cr-dome-shine2") : null;
    const plateGlow = dome ? dome.querySelector(".cr-plate-glow") : null;
    const plate = plateRef.current;

    let finished = false;
    const ctx = gsap.context(() => {
      // Content is already clipped via inline style for first paint;
      // keep gsap.set to ensure animation state is correct.
      gsap.set(content, { clipPath: "inset(0% 0% 100% 0% round 28px)", willChange: "clip-path" });
      gsap.set(overlay, { opacity: 1, willChange: "opacity" });
      gsap.set(dome, {
        yPercent: 0,
        rotation: 0,
        scale: 1,
        opacity: 1,
        transformOrigin: "50% 100%",
        willChange: "transform, opacity",
      });
      if (plate) {
        gsap.set(plate, {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          transformOrigin: "50% 50%",
          willChange: "transform, opacity",
        });
      }
      if (steamPaths.length > 0) {
        gsap.set(steamPaths, {
          opacity: 0,
          yPercent: 0,
          strokeDasharray: 160,
          strokeDashoffset: 160,
          willChange: "transform, opacity",
        });
      }
      if (steamBlur) gsap.set(steamBlur, { opacity: 0, scale: 0.98, willChange: "transform, opacity" });
      gsap.set([pills, cards], { opacity: 0, y: 10, willChange: "transform, opacity" });
      gsap.set(bottom, { opacity: 0, y: 14, scale: 0.985, willChange: "transform, opacity" });
      if (shine) gsap.set(shine, { opacity: 0, xPercent: -22, willChange: "transform, opacity" });
      if (shine2) gsap.set(shine2, { opacity: 0, xPercent: -26, willChange: "transform, opacity" });
      if (plateGlow) gsap.set(plateGlow, { opacity: 0, scale: 0.98, willChange: "transform, opacity" });

      const tl = gsap.timeline({ onComplete: () => setRevealDone(true) });

      // 1) anticipation
      tl.to(dome, { yPercent: -4, rotation: 1.7, duration: 0.16, ease: "power2.out" }, 0);
      tl.to(dome, { rotation: 0.6, duration: 0.14, ease: "power2.out" }, 0.16);
      tl.to(dome, { rotation: 1.1, duration: 0.12, ease: "power2.out" }, 0.3);
      tl.to(plateGlow, { opacity: 0.35, scale: 1, duration: 0.22, ease: "power2.out" }, 0.06);
      tl.to(plate, { yPercent: 5, duration: 0.18, ease: "power2.out" }, 0.06);

      // 2) steam fades in then drifts up and out
      if (steamPaths.length > 0) {
        tl.to(steamBlur, { opacity: 0.22, scale: 1, duration: 0.25, ease: "power2.out" }, 0.06);
        tl.to(steamPaths, { opacity: 0.6, duration: 0.22, stagger: 0.05, ease: "power2.out" }, 0.08);
        tl.to(steamPaths, { strokeDashoffset: 0, duration: 0.55, stagger: 0.06, ease: "power2.out" }, 0.1);
        tl.to(
          steamPaths,
          { yPercent: -130, opacity: 0, duration: dur * 0.92, stagger: 0.06, ease: "power2.out" },
          0.22,
        );
        tl.to(steamBlur, { opacity: 0, duration: 0.55, ease: "power2.out" }, 0.55);
      }

      // 3) dome lifts off
      tl.to(
        dome,
        { yPercent: -142, rotation: -2.4, scale: 1.05, opacity: 0, duration: dur, ease: "power3.inOut" },
        0.22,
      );
      // Plate slides down as the dome lifts (open effect)
      tl.to(
        plate,
        { yPercent: 34, scale: 0.995, opacity: 0.98, duration: dur * 0.85, ease: "power3.inOut" },
        0.24,
      );
      tl.to(shine, { opacity: 0.95, xPercent: 28, duration: dur * 0.65, ease: "power2.out" }, 0.18);
      tl.to(shine2, { opacity: 0.65, xPercent: 34, duration: dur * 0.7, ease: "power2.out" }, 0.22);
      tl.to([shine, shine2], { opacity: 0, duration: 0.25, ease: "power2.out" }, dur * 0.7);

      // 4) content reveals top->down underneath
      tl.to(
        content,
        { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: dur * 0.72, ease: "power3.out" },
        dur * 0.32,
      );

      // 5) overlay fades out (dome already invisible here, but keep node fade for safety)
      tl.to(overlay, { opacity: 0, duration: 0.32, ease: "power2.out" }, dur * 0.65);

      // 6) post-reveal stagger: pills, cards, bottom nav
      tl.to(pills, { opacity: 1, y: 0, duration: stagger, ease: "power3.out" }, dur * 0.55);
      tl.to(cards, { opacity: 1, y: 0, duration: stagger + 0.05, ease: "power3.out" }, dur * 0.62);
      tl.to(bottom, { opacity: 1, y: 0, scale: 1, duration: stagger + 0.05, ease: "power3.out" }, dur * 0.72);
    }, root);

    function finishReveal() {
      if (finished) return;
      finished = true;
      setRevealDone(true);
    }

    // Safety net: never block UI more than ~4.5s if the timeline somehow stalls.
    const safety = setTimeout(finishReveal, 4500);

    return () => {
      clearTimeout(safety);
      ctx.revert();
    };
  }, [builderEnabled, heroReveal, revealSpeed, revealEnabled]);

  function updateHeroValue(sectionId, patch) {
    if (!builderEnabled) return;
    if (sectionId) {
      builder?.updateSectionProps?.(sectionId, patch);
      return;
    }
    const next = { ...extras };
    if ("title" in patch) next.heroTitle = String(patch.title || "");
    if ("searchEnabled" in patch) next.searchEnabled = Boolean(patch.searchEnabled);
    builder?.updateSettings?.({ extras: next });
  }

  function renderCardRail(items, catName) {
    return (
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
        {(items || []).map((it) => (
          <div key={String(it.id)} className="w-[48%] min-w-[170px] max-w-[200px] snap-start">
            <ItemCard
              item={it}
              settings={settings}
              runtime={runtime}
              variant="card"
              tone="light"
              showImages={showImages}
              categoryName={catName}
            />
          </div>
        ))}
      </div>
    );
  }

  function renderHero(section) {
    const sectionId = section?.id ? String(section.id) : undefined;
    const cfg = resolveHeroConfig(section);
    const words = cfg.title.split(" ");
    const highlight = words.pop() || "";
    const head = words.join(" ");

    const pillCats = (filteredCategories || []).slice(0, 5);
    const previewCards = (flat || []).slice(0, 2);
    const surfaceBg =
      "radial-gradient(circle at 18% 0%, rgba(124,58,237,0.10), transparent 55%), radial-gradient(circle at 92% 15%, rgba(34,197,94,0.10), transparent 50%), linear-gradient(180deg, rgba(255,255,255,0.90), rgba(250,250,250,0.90))";

    return (
      <div ref={homeRef} className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-12 w-12 overflow-hidden rounded-full bg-white shadow-soft ring-1 ring-black/5">
            {settings?.logo ? (
              <img src={String(settings.logo)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-xs font-semibold text-zinc-600">
                {String(menu?.name || "SF").slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <NotificationsBell
            tone="light"
            hasActive={hasActiveOrder}
            onClick={() => setNotificationsOpen(true)}
          />
        </div>

        <div
          ref={heroRootRef}
          className={cn(
            "relative overflow-hidden rounded-[calc(var(--safrah-radius)+14px)] p-4 shadow-soft ring-1 ring-black/5",
            layoutMode === "appfeed" ? "min-h-[350px]" : "",
          )}
          style={{
            backgroundImage: surfaceBg,
            backgroundColor: "rgb(245 245 245)",
          }}
        >
          <div
            ref={heroContentRef}
            className="relative z-10"
            style={
              overlayActive
                ? { clipPath: "inset(0% 0% 100% 0% round 28px)" }
                : undefined
            }
          >
            <div className="space-y-1">
              <EditableText
                enabled={builderEnabled}
                value={head}
                className="text-[40px] leading-[1.02] font-black tracking-tight text-zinc-900"
                as="h1"
                onCommit={(v) =>
                  updateHeroValue(sectionId, { title: `${String(v || "").trim()} ${highlight}`.trim() })
                }
              />
              <div className="text-[40px] leading-[1.02] font-black tracking-tight" style={{ color: "var(--safrah-primary)" }}>
                {highlight}
              </div>
            </div>

            {cfg.searchEnabled ? (
              <div className="mt-4 rounded-[calc(var(--safrah-radius)+8px)] bg-white/90 shadow-soft ring-1 ring-black/5 backdrop-blur">
                <div className="flex items-center gap-3 p-2">
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search for food"
                    className="h-11 w-full rounded-full bg-zinc-100/70 px-5 text-sm outline-none transition focus:ring-2 focus:ring-[var(--safrah-primary)]"
                  />
                  <button
                    type="button"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white shadow-soft"
                    style={{ background: "var(--safrah-primary)" }}
                    aria-label="Filter options"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="4" y1="7" x2="20" y2="7" />
                      <circle cx="10" cy="7" r="1.8" fill="currentColor" />
                      <line x1="4" y1="12" x2="20" y2="12" />
                      <circle cx="15" cy="12" r="1.8" fill="currentColor" />
                      <line x1="4" y1="17" x2="20" y2="17" />
                      <circle cx="8" cy="17" r="1.8" fill="currentColor" />
                    </svg>
                  </button>
                </div>
              </div>
            ) : null}

            <div ref={heroPillsRef} className="mt-4">
              <CategoryTabs
                categories={[
                  { id: "__all__", name: "All", items: [] },
                  ...pillCats.map((c) => ({ id: c.id, name: c.name, items: [] })),
                ]}
                activeId={activeId || "__all__"}
                onSelect={(id) => {
                  if (String(id) === "__all__") return;
                  scrollTo(id);
                }}
                tone="light"
                className="mt-0"
              />
            </div>

            <div ref={heroCardsRef} className="mt-4 grid grid-cols-2 gap-3">
              {previewCards.map((it) => (
                <ItemCard
                  key={String(it.id)}
                  item={it}
                  settings={settings}
                  runtime={runtime}
                  variant="card"
                  tone="light"
                  showImages={showImages}
                  categoryName={it.categoryName}
                />
              ))}
            </div>
          </div>

          {overlayActive ? (
            <div
              ref={overlayRef}
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
              aria-hidden
            >
              {/* Soft steam field blur (subtle, cheap) */}
              <div
                className="cr-steam-blur absolute left-1/2 top-1/2 h-24 w-48 -translate-x-1/2 -translate-y-[82%] rounded-full blur-[14px]"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(0,0,0,0.16), rgba(0,0,0,0.0))",
                }}
              />

              {/* Steam wisps (behind the dome) */}
              <svg
                ref={steamRef}
                viewBox="0 0 200 140"
                className="absolute left-1/2 top-1/2 h-44 w-60 -translate-x-1/2 -translate-y-[58%]"
                preserveAspectRatio="xMidYMid meet"
              >
                <g className="cr-steam-blur" opacity="0">
                  <path d="M85 80 Q80 60 90 45 Q100 30 92 14" fill="none" stroke="rgba(0,0,0,0.16)" strokeWidth="8" strokeLinecap="round" />
                  <path d="M110 84 Q116 64 108 50 Q100 34 110 20" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="8" strokeLinecap="round" />
                  <path d="M122 88 Q128 70 122 56 Q118 42 124 28" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="8" strokeLinecap="round" />
                </g>
                <path
                  className="cr-steam"
                  d="M85 80 Q80 60 90 45 Q100 30 92 14"
                  fill="none"
                  stroke="rgba(0,0,0,0.18)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  className="cr-steam"
                  d="M110 84 Q116 64 108 50 Q100 34 110 20"
                  fill="none"
                  stroke="rgba(0,0,0,0.14)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  className="cr-steam"
                  d="M122 88 Q128 70 122 56 Q118 42 124 28"
                  fill="none"
                  stroke="rgba(0,0,0,0.12)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              {/* Cloche dome on top of plate */}
              <svg
                ref={domeRef}
                viewBox="0 0 200 140"
                className="absolute left-1/2 top-1/2 h-44 w-60 -translate-x-1/2 -translate-y-[42%]"
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <linearGradient id="domeBody" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor="#f1f3f6" />
                    <stop offset="0.55" stopColor="#cfd4dc" />
                    <stop offset="1" stopColor="#9aa1ad" />
                  </linearGradient>
                  <radialGradient id="domeShine" cx="35%" cy="20%" r="55%">
                    <stop offset="0" stopColor="rgba(255,255,255,0.85)" />
                    <stop offset="1" stopColor="rgba(255,255,255,0)" />
                  </radialGradient>
                  <radialGradient id="plateGlow" cx="50%" cy="45%" r="60%">
                    <stop offset="0" stopColor="rgba(255,255,255,0.85)" />
                    <stop offset="1" stopColor="rgba(255,255,255,0)" />
                  </radialGradient>
                </defs>
                {/* Soft ground shadow under plate */}
                <ellipse cx="100" cy="124" rx="80" ry="6" fill="rgba(0,0,0,0.14)" />
                {/* Plate (separate group so it can slide down) */}
                <g ref={plateRef}>
                  <ellipse cx="100" cy="118" rx="78" ry="8" fill="#e5e7eb" />
                  <ellipse cx="100" cy="116" rx="74" ry="6" fill="#f3f4f6" />
                  <ellipse className="cr-plate-glow" cx="100" cy="116" rx="66" ry="18" fill="url(#plateGlow)" opacity="0" />
                </g>
                {/* Dome body */}
                <path
                  d="M30 116 Q30 40 100 40 Q170 40 170 116 Z"
                  fill="url(#domeBody)"
                />
                {/* Dome rim band */}
                <rect x="28" y="112" width="144" height="6" rx="3" fill="#b9bfc9" />
                {/* Handle on top */}
                <circle cx="100" cy="36" r="6" fill="#9aa1ad" />
                <rect x="98" y="36" width="4" height="6" fill="#9aa1ad" />
                {/* Specular highlight */}
                <path
                  className="cr-dome-shine"
                  d="M40 76 Q70 30 130 38"
                  fill="none"
                  stroke="url(#domeShine)"
                  strokeWidth="22"
                  strokeLinecap="round"
                />
                <path
                  className="cr-dome-shine2"
                  d="M46 86 Q78 38 134 46"
                  fill="none"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  opacity="0"
                />
              </svg>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return <div>{renderHero(s)}</div>;
    if (s.type === "banner") {
      return (
        <Banner
          props={s.props}
          sectionId={s.id}
          builder={builder}
          builderEnabled={builderEnabled}
          tone="light"
          variant="soft"
          defaultTitle="New drops"
        />
      );
    }
    if (String(s.type).toLowerCase() === "featureditems") {
      const listTitle = String(s?.props?.listTitle || "Popular Food");
      const listActionText = String(s?.props?.listActionText || "View all");
      const maxItems = Math.max(1, Math.min(20, Number(s?.props?.maxItems || 8)));
      const wanted = Array.isArray(s?.props?.itemIds) ? s.props.itemIds.map(String) : [];
      const byId = new Map((flat || []).map((it) => [String(it.id), it]));
      const picked = wanted.length ? wanted.map((id) => byId.get(id)).filter(Boolean) : (flat || []).slice(0, maxItems);
      const final = picked.slice(0, maxItems);
      if (final.length === 0) return null;
      return (
        <div ref={featuredRef}>
          <SectionHeaderRow sectionId={s.id} title={listTitle} actionText={listActionText} builder={builder} builderEnabled={builderEnabled} />
          {renderCardRail(final, "")}
        </div>
      );
    }
    if (s.type === "categories") {
      const listTitle = String(s?.props?.listTitle || "Menu");
      const listActionText = String(s?.props?.listActionText || "See all");
      return (
        <div ref={categoriesRef}>
          <SectionHeaderRow sectionId={s.id} title={listTitle} actionText={listActionText} builder={builder} builderEnabled={builderEnabled} />
          {categoryMode !== "allonly" ? (
            <CategoryTabs categories={tabsCategories} activeId={activeId} onSelect={(id) => (String(id) === "__all__" ? smoothTo(categoriesRef, homeRef) : scrollTo(id))} tone="light" className="mt-2" />
          ) : null}
          {searchEmpty ? (
            <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft ring-1 ring-black/5">لا توجد نتائج مطابقة للبحث.</div>
          ) : (
            <div className="mt-4 space-y-6">
              {filteredCategories.map((cat) => (
                <section key={String(cat.id)} ref={(el) => { if (el && sectionRefs?.current) sectionRefs.current.set(String(cat.id), el); }} className="space-y-3">
                  <SectionHeaderRow sectionId={s.id} title={String(cat.name || "Category")} actionText={listActionText} builder={builder} builderEnabled={false} className="mb-2 mt-0" />
                  {renderCardRail(cat.items || [], cat.name)}
                </section>
              ))}
            </div>
          )}
        </div>
      );
    }
    if (s.type === "footer") return <div ref={footerRef}><Footer tone="light" /></div>;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled, categories: filteredCategories, activeCategoryId: activeId, onSelectCategory: scrollTo, flatItems: flat, bottomNavActiveKey: activeBottom, onBottomNavNavigate: handleBottomNav });
  }

  return (
    <div
      className={cn("mx-auto w-full max-w-md px-3 pb-24 pt-4 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5")}
      style={{ backgroundColor: "rgb(245 245 245)" }}
    >
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
            {searchEmpty ? (
              <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft ring-1 ring-black/5">لا توجد نتائج مطابقة للبحث.</div>
            ) : (
              <div ref={categoriesRef}>
                <SectionHeaderRow sectionId={undefined} title="Menu" actionText="See all" builder={builder} builderEnabled={builderEnabled} />
                <div className="mt-4 space-y-6">
                  {filteredCategories.map((cat) => (
                    <section key={String(cat.id)} className="space-y-3">
                      <SectionHeaderRow sectionId={undefined} title={String(cat.name || "Category")} actionText="See all" builder={builder} builderEnabled={false} className="mb-2 mt-0" />
                      {renderCardRail(cat.items || [], cat.name)}
                    </section>
                  ))}
                </div>
              </div>
            )}
            <div ref={footerRef}><Footer tone="light" /></div>
          </>
        }
      />

      <div className="fixed inset-x-0 bottom-4 z-30 mx-auto w-full max-w-md px-3 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5">
        <div ref={bottomNavRef} className="w-full">
          {(() => {
            const items = [
              { key: "home", target: "home", icon: "home" },
              { key: "popular", target: "popular", icon: "heart" },
              { key: "cart", target: "cart", icon: "cart" },
              { key: "account", target: "account", icon: "user" },
            ];
            const activeIdx = Math.max(0, items.findIndex((it) => String(it.key) === String(activeBottom)));
            const slotPct = 100 / items.length;
            const insetPx = 6; // matches px-1.5 / py-1.5 padding
            const bubbleLeft = `calc(${activeIdx * slotPct}% + ${insetPx}px)`;
            const bubbleWidth = `calc(${slotPct}% - ${insetPx * 2}px)`;

            return (
              <div
                className={cn(
                  "relative mx-auto w-full max-w-sm overflow-hidden rounded-full px-1.5 py-1.5 text-white shadow-card",
                  "ring-1 ring-black/10 backdrop-blur",
                )}
                style={{ background: "color-mix(in oklab, var(--safrah-primary) 92%, black 8%)" }}
              >
                <div
                  className={cn(
                    "pointer-events-none absolute inset-y-1.5 rounded-full bg-white shadow-soft",
                    "transition-[left,width] duration-300 ease-out",
                    "motion-reduce:transition-none",
                  )}
                  style={{ left: bubbleLeft, width: bubbleWidth }}
                  aria-hidden="true"
                />
                <div className="relative z-10 flex items-center">
                  {items.map((item) => {
                    const active = String(activeBottom) === String(item.key);
                    const isCart = item.icon === "cart";
                    const label =
                      item.icon === "home"
                        ? "Home"
                        : item.icon === "heart"
                          ? "Popular"
                          : item.icon === "cart"
                            ? "Cart"
                            : "Profile";
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleBottomNav(item)}
                        className={cn(
                          "relative flex h-11 min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full px-2",
                          "transition duration-200 [transition-timing-function:cubic-bezier(0.2,0.9,0.2,1)]",
                          "active:scale-[0.97] active:translate-y-[0.5px] motion-reduce:transition-none motion-reduce:transform-none",
                          active ? "text-zinc-900" : "text-white/90 hover:text-white",
                        )}
                        aria-label={label}
                      >
                        <span
                          className={cn(
                            "relative grid h-9 w-9 place-items-center rounded-full",
                            "transition-transform duration-200 [transition-timing-function:cubic-bezier(0.2,0.9,0.2,1)]",
                            "motion-reduce:transition-none",
                            active ? "-translate-y-[1px] scale-[1.06]" : "translate-y-0 scale-100",
                          )}
                          aria-hidden="true"
                        >
                          {item.icon === "home" ? (
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5 12 4l9 6.5" /><path d="M6.5 9.5V20h11V9.5" /></svg>
                          ) : item.icon === "heart" ? (
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
                          ) : item.icon === "cart" ? (
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="20" r="1.6" /><circle cx="18" cy="20" r="1.6" /><path d="M3 4h2l2.1 11h11.7l1.6-7H7" /></svg>
                          ) : (
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></svg>
                          )}
                          {isCart && cartCount > 0 ? (
                            <span
                              className={cn(
                                "absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none",
                                active ? "bg-zinc-900 text-white" : "bg-white text-zinc-900",
                              )}
                              aria-hidden="true"
                            >
                              {cartCount > 9 ? "9+" : cartCount}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      <RestaurantProfileSheet
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        menu={menu}
        settings={settings}
        templateId="clay-reveal"
      />
      <OrderStatusSheet
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        menu={menu}
        runtime={runtime}
      />
    </div>
  );
}
