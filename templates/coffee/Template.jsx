"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import SectionShell from "../../components/menu/builder/SectionShell";
import EditableText from "../../components/menu/builder/EditableText";

function formatPrice(value) {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "—";
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(num);
}

function initials(name) {
  const s = String(name || "").trim();
  return (s[0] || "C").toUpperCase();
}

function itemImage(it) {
  return it?.image || it?.imageUrl || "";
}

function itemDescription(it) {
  const d = it?.description ?? it?.notes ?? "";
  return String(d).trim();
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

/** Subtle fade-in when section enters the viewport */
function FadeIn({ children, className }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setVisible(true);
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={cn(
        "transition-all duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

export default function CoffeeTemplate({ menu, categories, settings, runtime, builder }) {
  const sections = Array.isArray(settings?.sections) ? settings.sections : [];
  const cover = String(settings?.cover || "");
  const logo = String(settings?.logo || "");
  const showImages = settings?.showImages !== false;
  const layout = String(settings?.layout || "list");
  const isDark = false;

  const heroTitle = String(settings?.coffeeHeroTitle || "ابدأ يومك بالمزاج الصح");
  const heroSubtitle = String(settings?.coffeeHeroSubtitle || "زاوية هادئة للقهوة والكلام الحلو.");
  const footerQuote = String(settings?.coffeeFooterQuote || "القهوة الجيدة لطف يومي صغير.");

  const heroRef = useRef(null);
  const menuAnchorRef = useRef(null);
  const sectionRefs = useRef(new Map());
  const [activeCatId, setActiveCatId] = useState(() => String(categories?.[0]?.id || ""));
  const firstCategoryId = categories?.[0]?.id ? String(categories[0].id) : "";
  const currentCatId = activeCatId || firstCategoryId;

  const flat = useMemo(() => flatItems(categories), [categories]);
  const orderingEnabled = Boolean(runtime?.orderingEnabled);
  const builderEnabled = Boolean(builder?.enabled);

  function scrollToCategory(id) {
    if (id === "menu") {
      menuAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (categories[0]) setActiveCatId(String(categories[0].id));
      return;
    }
    const el = sectionRefs.current.get(String(id));
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveCatId(String(id));
    }
  }

  function exploreMenu() {
    scrollToCategory("menu");
  }

  const shell = isDark ? "text-stone-100" : "text-stone-800";
  const card = isDark
    ? "border border-stone-700/80 bg-stone-900/40"
    : "border border-stone-200/70 bg-white/65 backdrop-blur-sm";
  const pillIdle = isDark
    ? "border border-stone-600/60 bg-stone-800/60 text-stone-200 hover:bg-stone-800"
    : "border border-stone-200/80 bg-white/50 text-stone-700 hover:bg-white/90";
  const pillActive = isDark ? "text-stone-950 shadow-sm" : "text-white shadow-sm";

  function renderHero() {
    return (
      <FadeIn>
        <header ref={heroRef} className="relative overflow-hidden">
          <div className="relative min-h-[42vh] sm:min-h-[48vh]">
            {cover ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" loading="eager" />
                <div
                  className={cn(
                    "absolute inset-0",
                    isDark ? "bg-gradient-to-t from-stone-950 via-stone-950/75 to-stone-900/35" : "bg-gradient-to-t from-[#F5F0E8] via-[#F5F0E8]/55 to-black/20",
                  )}
                />
              </>
            ) : (
              <div
                className={cn(
                  "absolute inset-0",
                  isDark ? "bg-gradient-to-br from-stone-900 via-stone-950 to-black" : "bg-gradient-to-br from-[#EDE4D7] via-[#F5F0E8] to-[#E8DED0]",
                )}
                style={{
                  backgroundImage: isDark
                    ? undefined
                    : `radial-gradient(ellipse 90% 70% at 50% 0%, color-mix(in srgb, var(--safrah-primary) 18%, transparent), transparent 55%)`,
                }}
              />
            )}

            <div className="relative z-[1] flex min-h-[42vh] flex-col justify-end px-5 pb-12 pt-20 sm:min-h-[48vh] sm:px-8 sm:pb-16">
              <div className="mx-auto w-full max-w-2xl text-center">
                {logo ? (
                  <div className="mx-auto mb-8 h-16 w-16 overflow-hidden rounded-2xl border border-white/25 bg-white/10 shadow-lg backdrop-blur-md sm:h-20 sm:w-20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={logo} alt="" className="h-full w-full object-cover" />
                  </div>
                ) : null}

                <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-stone-500">
                  {menu?.name || "المقهى"}
                </p>
                <EditableText
                  enabled={builderEnabled}
                  value={heroTitle}
                  className={cn(
                    "mt-4 font-serif text-[2rem] font-normal leading-[1.15] tracking-tight sm:text-5xl",
                    isDark ? "text-stone-50" : "text-stone-900",
                  )}
                  onCommit={(v) => builder?.updateSettings?.({ coffeeHeroTitle: String(v || "") })}
                />
                <EditableText
                  enabled={builderEnabled}
                  value={heroSubtitle}
                  placeholder="A gentle subtitle…"
                  className={cn("mt-4 max-w-lg text-base font-normal leading-relaxed sm:text-lg", isDark ? "text-stone-300" : "text-stone-600")}
                  onCommit={(v) => builder?.updateSettings?.({ coffeeHeroSubtitle: String(v || "") })}
                />

                <div className="mt-10">
                  <button
                    type="button"
                    onClick={exploreMenu}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition",
                      isDark
                        ? "border border-stone-600/70 bg-stone-900/30 text-stone-200 hover:bg-stone-800/50"
                        : "border border-stone-300/80 bg-white/40 text-stone-800 hover:bg-white/70",
                    )}
                  >
                    استكشف القائمة
                    <span className="text-xs opacity-70" aria-hidden="true">
                      ↓
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>
      </FadeIn>
    );
  }

  function renderFeaturedItems(props, sectionId) {
    const sk = sectionId || "featuredItems";
    const title = String(props?.title || "اختيارات الشيف");
    const maxItems = Math.max(1, Math.min(8, Number(props?.maxItems || 3)));
    const wanted = Array.isArray(props?.itemIds) ? props.itemIds.map(String) : [];
    const all = flat;
    const byId = new Map(all.map((it) => [String(it.id), it]));
    const picked = wanted.length ? wanted.map((id) => byId.get(id)).filter(Boolean) : all.slice(0, maxItems);
    const final = picked.slice(0, maxItems);
    if (!final.length) return null;

    return (
      <FadeIn className="mt-4">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <EditableText
              enabled={builderEnabled}
              value={title}
              className={cn("font-serif text-2xl font-normal tracking-tight sm:text-3xl", isDark ? "text-stone-50" : "text-stone-900")}
              onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
            />
            <p className={cn("mt-2 text-sm", isDark ? "text-stone-500" : "text-stone-500")}>اختيارات اليوم</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {final.map((it) => {
              const unavailable = !it.available;
              const customizable = hasItemCustomization(it);
              const img = itemImage(it);
              const desc = itemDescription(it);
              return (
                <article
                  key={it.id}
                  className={cn(
                    "group flex flex-col overflow-hidden rounded-[var(--safrah-radius)] transition duration-500 ease-out",
                    card,
                    unavailable && "opacity-60",
                  )}
                >
                  {showImages ? (
                    <div className="relative aspect-[5/4] w-full overflow-hidden bg-stone-200/40">
                      {img ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={String(img)}
                          alt=""
                          className="h-full w-full object-cover transition duration-[1.1s] ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                          loading="lazy"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center font-serif text-2xl text-stone-400">{initials(it.name)}</div>
                      )}
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className={cn("font-serif text-lg font-medium", isDark ? "text-stone-100" : "text-stone-900")}>{it.name}</h3>
                    {desc ? (
                      <p className={cn("mt-2 line-clamp-3 text-sm leading-relaxed", isDark ? "text-stone-400" : "text-stone-600")}>{desc}</p>
                    ) : null}
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <span className={cn("font-medium tabular-nums", isDark ? "text-stone-200" : "text-stone-800")}>{formatPrice(it.price)}</span>
                      {orderingEnabled && !unavailable ? (
                        <button
                          type="button"
                          onClick={() => runtime?.addToCart(String(it.id))}
                          className={cn(
                            "rounded-full px-4 py-2 text-xs font-medium transition",
                            isDark
                              ? "border border-stone-500/60 text-stone-100 hover:bg-stone-800"
                              : "border border-stone-300/90 text-stone-800 hover:bg-stone-50",
                          )}
                        >
                          {customizable ? "تخصيص" : "إضافة"}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </FadeIn>
    );
  }

  function renderCategoryPills() {
    if (!categories.length) return null;
    return (
      <div
        className={cn("sticky top-0 z-20 border-b backdrop-blur-md", isDark ? "border-stone-800/80" : "border-stone-200/60")}
        style={{
          background: isDark
            ? "color-mix(in srgb, var(--safrah-secondary) 92%, transparent)"
            : "color-mix(in srgb, var(--safrah-primary) 10%, rgba(245, 240, 232, 0.92))",
        }}
      >
        <div className="mx-auto max-w-3xl px-3 py-4 sm:px-4">
          <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((c) => {
              const id = String(c.id);
                  const active = id === currentCatId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollToCategory(id)}
                  className={cn("shrink-0 snap-start rounded-full px-4 py-2 text-sm font-medium transition duration-300", pillIdle, active && pillActive)}
                  style={active ? { background: "var(--safrah-primary)" } : undefined}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function renderCategories() {
    return (
      <div id="coffee-menu" ref={menuAnchorRef} className="scroll-mt-28">
        {renderCategoryPills()}

        <div className="mx-auto max-w-3xl space-y-14 px-4 py-12 sm:px-6">
          {categories.map((cat) => (
            <FadeIn key={cat.id}>
              <section
                ref={(el) => {
                  if (!el) return;
                  sectionRefs.current.set(String(cat.id), el);
                }}
                className="scroll-mt-36"
              >
                <h2 className={cn("font-serif text-xl font-normal tracking-tight sm:text-2xl", isDark ? "text-stone-100" : "text-stone-900")}>
                  {cat.name}
                </h2>
                <div className={cn("mt-6", layout === "grid" ? "grid gap-5 sm:grid-cols-2" : "flex flex-col gap-4")}>
                  {(cat.items ?? []).map((it) => {
                    const id = String(it.id);
                    const unavailable = !it.available;
                    const customizable = hasItemCustomization(it);
                    const img = itemImage(it);
                    const desc = itemDescription(it);
                    const isGrid = layout === "grid";

                    return (
                      <div
                        key={id}
                        className={cn(
                          "group flex gap-4 rounded-[var(--safrah-radius)] p-4 transition duration-300",
                          card,
                          layout === "list" ? "items-start" : "flex-col",
                          unavailable && "opacity-60",
                        )}
                      >
                        {showImages && img ? (
                          <div
                            className={cn(
                              "shrink-0 overflow-hidden rounded-xl bg-stone-200/50",
                              isGrid ? "aspect-[4/3] w-full" : "h-16 w-16 sm:h-20 sm:w-20",
                            )}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={String(img)}
                              alt=""
                              className="h-full w-full object-cover transition duration-[1.05s] ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
                              loading="lazy"
                            />
                          </div>
                        ) : showImages && !img ? (
                          <div
                            className={cn(
                              "grid shrink-0 place-items-center rounded-xl border border-dashed border-stone-300/60 bg-stone-100/40 font-serif text-sm text-stone-400",
                              isGrid ? "aspect-[4/3] w-full" : "h-16 w-16 sm:h-20 sm:w-20",
                            )}
                          >
                            {initials(it.name)}
                          </div>
                        ) : null}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <h3 className={cn("font-serif text-lg font-medium", isDark ? "text-stone-100" : "text-stone-900")}>{it.name}</h3>
                            <span className={cn("shrink-0 font-medium tabular-nums", isDark ? "text-stone-200" : "text-stone-800")}>
                              {formatPrice(it.price)}
                            </span>
                          </div>
                          {desc ? (
                            <p className={cn("mt-2 text-sm leading-relaxed", isDark ? "text-stone-400" : "text-stone-600")}>{desc}</p>
                          ) : null}
                          {customizable ? (
                            <p className={cn("mt-2 text-[11px] font-medium uppercase tracking-wide", isDark ? "text-stone-500" : "text-stone-500")}>
                              خصص الصنف قبل الإضافة
                            </p>
                          ) : null}
                          {orderingEnabled ? (
                            <div className="mt-4">
                              <button
                                type="button"
                                onClick={() => runtime?.addToCart(id)}
                                disabled={unavailable}
                                className={cn(
                                  "rounded-full px-4 py-2 text-xs font-medium transition",
                                  isDark
                                    ? "border border-stone-500/50 text-stone-100 hover:bg-stone-800 disabled:opacity-40"
                                    : "border border-stone-300/90 text-stone-800 hover:bg-white disabled:opacity-40",
                                )}
                              >
                                {unavailable ? "غير متوفر" : customizable ? "تخصيص" : "إضافة"}
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </FadeIn>
          ))}
        </div>
      </div>
    );
  }

  function renderFooter() {
    return (
      <footer className={cn("border-t px-5 py-14 sm:px-8", isDark ? "border-stone-800 bg-stone-950" : "border-stone-200/70 bg-[#EDE8DF]")}>
        <div className="mx-auto max-w-xl text-center">
          <EditableText
            enabled={builderEnabled}
            value={footerQuote}
            className={cn("font-serif text-lg font-normal leading-relaxed italic sm:text-xl", isDark ? "text-stone-300" : "text-stone-600")}
            onCommit={(v) => builder?.updateSettings?.({ coffeeFooterQuote: String(v || "") })}
          />
          <p className={cn("mt-8 text-xs font-medium tracking-wide", isDark ? "text-stone-500" : "text-stone-500")}>
            <span className="opacity-80">مشغّل بواسطة </span>
            <span className={cn("font-semibold", isDark ? "text-stone-300" : "text-stone-700")}>سفرة</span>
          </p>
        </div>
      </footer>
    );
  }

  function renderBanner(props, sectionId) {
    const sk = sectionId || "banner";
    const title = String(props?.title || "");
    const subtitle = String(props?.subtitle || "");
    if (!title.trim() && !subtitle.trim()) return null;
    return (
      <FadeIn>
        <div className={cn("mx-auto max-w-3xl px-4 pt-8 sm:px-6", isDark ? "text-stone-200" : "text-stone-700")}>
          <div className={cn("rounded-[var(--safrah-radius)] p-6 text-center", card)}>
            {title ? (
              <EditableText
                enabled={builderEnabled}
                value={title}
                className="font-serif text-lg font-medium"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
              />
            ) : null}
            {subtitle ? (
              <EditableText
                enabled={builderEnabled}
                value={subtitle}
                placeholder="…"
                className="mt-2 text-sm leading-relaxed opacity-90"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { subtitle: String(v || "") })}
              />
            ) : null}
          </div>
        </div>
      </FadeIn>
    );
  }

  function runSection(s, idx) {
    const content =
      s.type === "hero"
        ? renderHero()
        : s.type === "banner"
          ? renderBanner(s.props, s.id)
          : String(s.type).toLowerCase() === "featureditems"
            ? renderFeaturedItems(s.props, s.id)
            : s.type === "categories"
              ? renderCategories()
              : s.type === "footer"
                ? renderFooter()
                : null;
    if (!content) return null;
    const sectionKey = `${String(s?.id ?? s?.type ?? "section")}-${idx}`;
    return builderEnabled ? (
      <SectionShell key={sectionKey} section={s} index={idx} builder={builder}>
        {content}
      </SectionShell>
    ) : (
      <div key={sectionKey}>{content}</div>
    );
  }

  return (
    <div
      className={cn("min-h-screen scroll-smooth antialiased", shell)}
      style={{
        background: isDark ? "var(--safrah-secondary)" : "color-mix(in srgb, var(--safrah-primary) 6%, #f5f0e8)",
      }}
    >
      {sections.length ? (
        sections
          .filter((s) => s && s.enabled !== false)
          .map((s, idx) => runSection(s, idx))
      ) : (
        <>
          {renderHero()}
          {renderFeaturedItems({ title: "اختيارات الشيف", maxItems: 3, itemIds: [] })}
          {renderCategories()}
          {renderFooter()}
        </>
      )}

      {runtime?.error ? (
        <div className="mx-4 mt-4 rounded-2xl border border-red-200/40 bg-red-50/90 px-4 py-3 text-sm text-red-900">
          {runtime.error}
        </div>
      ) : null}
      {runtime?.success ? (
        <div className="mx-4 mt-4 rounded-2xl border border-emerald-200/50 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-950">
          <div className="font-medium">شكراً لك — تم استلام طلبك.</div>
          <div className="mt-1 opacity-90">سنتواصل معك قريباً.</div>
        </div>
      ) : null}
    </div>
  );
}
