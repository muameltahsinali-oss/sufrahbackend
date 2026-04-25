"use client";

import { useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import SectionShell from "../../components/menu/builder/SectionShell";
import EditableText from "../../components/menu/builder/EditableText";

function formatPrice(value) {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "-";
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

function isPopularItem(it, settings, idxInCat) {
  const ids = Array.isArray(settings?.popularItemIds) ? settings.popularItemIds.map(String) : [];
  if (ids.length && ids.includes(String(it.id))) return true;
  if (it?.popular === true || it?.featured === true) return true;
  return idxInCat === 0;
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

export default function StreetFoodTemplate({ menu, categories, settings, runtime, builder }) {
  const sections = Array.isArray(settings?.sections) ? settings.sections : [];
  const cover = String(settings?.cover || "");
  const logo = String(settings?.logo || "");
  const showImages = settings?.showImages !== false;
  const layout = String(settings?.layout || "grid");

  const heroTitle = String(settings?.streetHeroTitle || "حار وطازج 🔥");
  const heroSubtitle = String(settings?.streetHeroSubtitle || "اطلب بسرعة.. والطعم يوصل طازج.");

  const heroRef = useRef(null);
  const menuAnchorRef = useRef(null);
  const sectionRefs = useRef(new Map());
  const [activeCatId, setActiveCatId] = useState(() => String(categories?.[0]?.id || "all"));

  const orderingEnabled = Boolean(runtime?.orderingEnabled);
  const builderEnabled = Boolean(builder?.enabled);

  function scrollToCategory(id) {
    if (id === "all") {
      menuAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveCatId("all");
      return;
    }
    const el = sectionRefs.current.get(String(id));
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveCatId(String(id));
    }
  }

  function orderNowClick() {
    scrollToCategory("all");
  }

  function renderHero() {
    return (
      <div ref={heroRef} className="relative overflow-hidden">
        <div className="relative min-h-[52vh] sm:min-h-[56vh]">
          {cover ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" loading="eager" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-zinc-900/40" />
            </>
          ) : (
            <div
              className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black"
              style={{
                backgroundImage: `radial-gradient(ellipse 80% 60% at 50% 0%, color-mix(in srgb, var(--safrah-primary) 45%, transparent), transparent)`,
              }}
            />
          )}

          <div className="relative z-[1] flex min-h-[52vh] flex-col justify-end px-4 pb-10 pt-16 sm:min-h-[56vh] sm:px-6 sm:pb-12">
            <div className="mx-auto w-full max-w-3xl text-center">
              <p className="text-xs font-black uppercase tracking-[0.25em] text-white/70">سفرة · ستريت فود</p>
              <EditableText
                enabled={builderEnabled}
                value={heroTitle}
                className="mt-3 font-black leading-[1.05] text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.45)] text-4xl sm:text-5xl md:text-6xl"
                onCommit={(v) => builder?.updateSettings?.({ streetHeroTitle: String(v || "") })}
              />
              <EditableText
                enabled={builderEnabled}
                value={heroSubtitle}
                placeholder="Tagline…"
                className="mt-3 text-lg font-semibold text-white/85 sm:text-xl"
                onCommit={(v) => builder?.updateSettings?.({ streetHeroSubtitle: String(v || "") })}
              />

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <button
                  type="button"
                  onClick={orderNowClick}
                  className="inline-flex min-h-[52px] w-full max-w-xs items-center justify-center rounded-2xl bg-white px-8 text-base font-black uppercase tracking-wide text-zinc-950 shadow-lg transition hover:scale-[1.02] active:scale-[0.98] sm:w-auto"
                  style={{ boxShadow: `0 0 0 4px color-mix(in srgb, var(--safrah-primary) 35%, transparent)` }}
                >
                  اطلب الآن
                </button>
                {menu?.phone ? (
                  <a
                    href={`tel:${normalizePhone(menu.phone)}`}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border-2 border-white/30 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    اتصال {menu.phone}
                  </a>
                ) : null}
              </div>

              {logo ? (
                <div className="mx-auto mt-8 h-16 w-16 overflow-hidden rounded-2xl border-2 border-white/20 bg-white/10 p-1 shadow-xl backdrop-blur-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logo} alt="" className="h-full w-full object-cover" />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderCategoryChips() {
    if (!categories.length) return null;
    return (
      <div className="sticky top-0 z-[35] border-b border-white/10 bg-zinc-950/95 shadow-lg shadow-black/20 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-2 py-3 sm:px-4">
          <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-widest text-white/50">القائمة</p>
          <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => scrollToCategory("all")}
              className={cn(
                "shrink-0 snap-start rounded-full px-4 py-2.5 text-sm font-bold transition",
                activeCatId === "all"
                  ? "text-zinc-950 shadow-md"
                  : "border border-white/15 bg-white/5 text-white/90 hover:bg-white/10",
              )}
              style={activeCatId === "all" ? { background: "var(--safrah-primary)" } : undefined}
            >
              الكل
            </button>
            {categories.map((c) => {
              const id = String(c.id);
              const active = id === activeCatId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollToCategory(id)}
                  className={cn(
                    "shrink-0 snap-start rounded-full px-4 py-2.5 text-sm font-bold transition",
                    active ? "text-zinc-950 shadow-md" : "border border-white/15 bg-white/5 text-white/90 hover:bg-white/10",
                  )}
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
      <div id="street-menu" ref={menuAnchorRef} className="scroll-mt-[7rem] px-3 pb-8 pt-4 sm:px-4">
        {renderCategoryChips()}

        <div className="mx-auto mt-6 max-w-5xl space-y-12">
          {categories.map((cat) => (
            <section
              key={cat.id}
              ref={(el) => {
                if (!el) return;
                sectionRefs.current.set(String(cat.id), el);
              }}
              className="scroll-mt-32"
            >
              <div className="mb-4 flex items-end justify-between gap-2 border-b border-white/10 pb-2">
                <h2 className="text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">{cat.name}</h2>
                <span className="text-xs font-bold text-white/40">{(cat.items ?? []).length} صنف</span>
              </div>

              <div className={layout === "list" ? "space-y-3" : "grid gap-4 sm:grid-cols-2"}>
                {(cat.items ?? []).map((it, idx) => {
                  const id = String(it.id);
                  const unavailable = !it.available;
                  const popular = isPopularItem(it, settings, idx) && !unavailable;
                  const customizable = hasItemCustomization(it);
                  const isGrid = layout !== "list";

                  const addBtn = orderingEnabled ? (
                    <button
                      type="button"
                      onClick={() => runtime?.addToCart(id)}
                      disabled={unavailable}
                      className={cn(
                        "inline-flex min-h-[48px] min-w-[120px] flex-1 items-center justify-center rounded-xl px-5 text-sm font-black uppercase tracking-wide text-white transition",
                        "hover:brightness-110 active:scale-[0.97] disabled:opacity-40",
                      )}
                      style={{ background: "var(--safrah-primary)" }}
                    >
                      {customizable ? "تخصيص" : "إضافة"}
                    </button>
                  ) : null;

                  const priceEl = (
                    <span className="text-2xl font-black tabular-nums text-white sm:text-3xl">{formatPrice(it.price)}</span>
                  );

                  return (
                    <div
                      key={id}
                      className={cn(
                        "group overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/80 shadow-xl transition hover:border-white/20 hover:shadow-2xl",
                        unavailable && "opacity-60",
                        isGrid ? "flex flex-col" : "flex flex-row items-stretch gap-3 p-3",
                      )}
                    >
                      {isGrid && showImages ? (
                        <div className="relative aspect-[16/11] w-full shrink-0 overflow-hidden bg-zinc-800">
                          {it.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={String(it.image)}
                              alt=""
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              loading="lazy"
                            />
                          ) : (
                            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-zinc-700 to-zinc-900 text-3xl font-black text-white/40">
                              {initials(it.name)}
                            </div>
                          )}
                          {popular ? (
                            <span
                              className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/65 px-2.5 py-1 text-[11px] font-black uppercase tracking-wide backdrop-blur-sm"
                              style={{ color: "var(--safrah-accent, #fde047)" }}
                            >
                              🔥 الأكثر طلباً
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      <div className={cn("flex flex-1 flex-col p-4", !isGrid && "min-w-0 justify-center py-2")}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-lg font-bold leading-tight text-white sm:text-xl">{it.name}</h3>
                              {popular && !isGrid ? (
                                <span
                                  className="rounded-full border border-white/20 bg-black/40 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide"
                                  style={{ color: "var(--safrah-accent, #fde047)" }}
                                >
                                  🔥 الأكثر طلباً
                                </span>
                              ) : null}
                            </div>
                            {!isGrid && showImages ? (
                              <div className="mt-2 h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 sm:hidden">
                                {it.image ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                                ) : (
                                  <div className="grid h-full w-full place-items-center text-sm font-bold text-white/40">
                                    {initials(it.name)}
                                  </div>
                                )}
                              </div>
                            ) : null}
                          </div>
                          {priceEl}
                        </div>
                        {unavailable ? (
                          <p className="mt-2 text-xs font-bold uppercase text-red-400">نفد</p>
                        ) : (
                          <div className="mt-4 flex items-center gap-2">
                            {customizable ? (
                              <span className="text-[11px] font-bold uppercase tracking-wide text-white/50">تخصيص</span>
                            ) : null}
                            {addBtn}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  function renderFooter() {
    return (
      <footer className="border-t border-white/10 bg-black/40 px-4 py-8 text-center">
        <p className="text-xs font-semibold text-white/50">
          مشغّل بواسطة <span className="text-white/80">سفرة</span> · قالب ستريت فود
        </p>
        {menu?.whatsapp ? (
          <a
            href={`https://wa.me/${normalizeWaNumber(menu.whatsapp)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex text-sm font-bold text-white/90 underline decoration-white/30 underline-offset-4 hover:text-white"
          >
            تواصل عبر واتساب
          </a>
        ) : null}
      </footer>
    );
  }

  const runSection = (s, idx) => {
    const content =
      s.type === "hero"
        ? renderHero()
        : s.type === "categories"
          ? renderCategories()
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
  };

  return (
    <div
      className="min-h-screen text-zinc-100 antialiased"
      style={{ backgroundColor: "var(--safrah-secondary)" }}
    >
      {sections.length
        ? sections
            .filter((s) => s && s.enabled !== false)
            .map((s, idx) => runSection(s, idx))
        : (
            <>
              {renderHero()}
              {renderCategories()}
              {renderFooter()}
            </>
          )}

      {runtime?.error ? (
        <div className="mx-4 mt-4 rounded-2xl border border-red-500/40 bg-red-950/80 px-4 py-3 text-sm text-red-200">
          {runtime.error}
        </div>
      ) : null}
      {runtime?.success ? (
        <div className="mx-4 mt-4 rounded-2xl border border-emerald-500/40 bg-emerald-950/80 px-4 py-3 text-sm text-emerald-100">
          <div className="font-black uppercase tracking-wide">تم استلام الطلب</div>
          <div className="mt-1 opacity-90">سنتواصل معك قريباً.</div>
          {runtime.waLink ? (
            <a
              href={runtime.waLink}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-500 px-4 text-sm font-bold text-emerald-950"
            >
              فتح واتساب
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
