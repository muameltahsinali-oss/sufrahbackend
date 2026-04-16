"use client";

import { useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import { Button } from "../../components/ui/Button";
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

function flatItems(categories) {
  const out = [];
  for (const c of categories ?? []) {
    for (const it of c.items ?? []) out.push({ ...it, id: String(it.id), categoryName: c.name });
  }
  return out;
}

export default function ModernTemplate({ menu, categories, settings, runtime, builder }) {
  const sections = Array.isArray(settings?.sections) ? settings.sections : [];
  const cover = String(settings?.cover || "");
  const logo = String(settings?.logo || "");
  const showImages = Boolean(settings?.showImages);
  const layout = String(settings?.layout || "grid");

  const heroRef = useRef(null);
  const sectionRefs = useRef(new Map());
  const [activeCatId, setActiveCatId] = useState(() => String(categories?.[0]?.id || ""));
  const firstCategoryId = categories?.[0]?.id ? String(categories[0].id) : "";
  const currentCatId = activeCatId || firstCategoryId;

  function scrollToCategory(id) {
    const el = sectionRefs.current.get(String(id));
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveCatId(String(id));
    }
  }

  const orderingEnabled = Boolean(runtime?.orderingEnabled);
  const builderEnabled = Boolean(builder?.enabled);

  function renderBanner(props, sectionId) {
    const sk = sectionId || "banner";
    const title = String(props?.title || "Special offer");
    const subtitle = String(props?.subtitle || "");
    const ctaLabel = String(props?.ctaLabel || "").trim();
    const ctaHref = String(props?.ctaHref || "").trim();

    return (
      <div className="mt-6 overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white shadow-soft dark:border-white/10 dark:bg-zinc-950">
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <EditableText
                enabled={builderEnabled}
                value={title}
                className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
              />
              <EditableText
                enabled={builderEnabled}
                value={subtitle}
                placeholder="Subtitle…"
                className="mt-1 text-sm text-zinc-600 dark:text-zinc-400"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { subtitle: String(v || "") })}
              />
            </div>
            {ctaLabel && ctaHref ? (
              <a
                href={ctaHref}
                className="inline-flex h-10 items-center justify-center rounded-[calc(var(--safrah-radius)-6px)] px-4 text-sm font-semibold text-white transition hover:opacity-95"
                style={{ background: "var(--safrah-primary)" }}
              >
                <EditableText
                  enabled={builderEnabled}
                  value={ctaLabel}
                  className="text-sm font-semibold text-white"
                  onCommit={(v) => builder?.updateSectionProps?.(sk, { ctaLabel: String(v || "") })}
                  as="span"
                />
              </a>
            ) : (
              <div
                className="h-10 w-10 shrink-0 rounded-[calc(var(--safrah-radius)-6px)]"
                style={{ background: "var(--safrah-primary)" }}
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  function renderFeaturedItems(props, sectionId) {
    const sk = sectionId || "featuredItems";
    const title = String(props?.title || "Featured");
    const maxItems = Math.max(1, Math.min(24, Number(props?.maxItems || 6)));
    const wanted = Array.isArray(props?.itemIds) ? props.itemIds.map(String) : [];
    const all = flatItems(categories);
    const byId = new Map(all.map((it) => [String(it.id), it]));
    const picked = wanted.length ? wanted.map((id) => byId.get(id)).filter(Boolean) : all.slice(0, maxItems);
    const final = picked.slice(0, maxItems);

    if (!final.length) return null;

    return (
      <div className="mt-8">
        <div className="mb-3 flex items-end justify-between gap-3">
          <EditableText
            enabled={builderEnabled}
            value={title}
            className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
          />
          <div className="text-xs text-zinc-500 dark:text-zinc-400">{final.length} item(s)</div>
        </div>

        <div className={layout === "list" ? "grid gap-3" : "grid gap-3 md:grid-cols-2"}>
          {final.map((it) => {
            const unavailable = !it.available;
            const isGrid = layout !== "list";
            const addBtn = orderingEnabled ? (
              <button
                type="button"
                onClick={() => runtime?.addToCart(String(it.id))}
                disabled={unavailable}
                className={cn(
                  "inline-flex items-center justify-center rounded-[calc(var(--safrah-radius)-6px)] px-4 py-2 text-sm font-semibold text-white transition",
                  "focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50",
                  "hover:scale-[1.02] active:scale-[0.98]",
                )}
                style={{ background: "var(--safrah-primary)" }}
              >
                Add
              </button>
            ) : null;

            return (
              <div
                key={it.id}
                className={cn(
                  isGrid
                    ? "flex flex-col overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white shadow-soft transition hover:-translate-y-[1px] hover:shadow-card dark:border-white/10 dark:bg-zinc-950"
                    : "flex items-center justify-between gap-4 rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white p-4 shadow-soft transition hover:-translate-y-[1px] hover:shadow-card dark:border-white/10 dark:bg-zinc-950",
                  unavailable ? "opacity-70" : null,
                )}
              >
                {isGrid && showImages ? (
                  <div className="aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-zinc-200/70 bg-zinc-50 dark:border-white/10 dark:bg-white/10">
                    {it.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-lg font-semibold text-zinc-500 dark:text-zinc-300">
                        {initials(it.name)}
                      </div>
                    )}
                  </div>
                ) : null}

                {isGrid ? (
                  <div className="flex flex-1 flex-col p-4">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{it.name}</div>
                      <div className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{formatPrice(it.price)}</div>
                      <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{it.categoryName}</div>
                    </div>
                    <div className="mt-3 flex shrink-0 justify-end">{addBtn}</div>
                  </div>
                ) : (
                  <>
                    <div className="flex min-w-0 items-center gap-3">
                      {showImages ? (
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[calc(var(--safrah-radius)-6px)] border border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-white/10">
                          {it.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="grid h-full w-full place-items-center text-sm font-semibold text-zinc-500 dark:text-zinc-300">
                              {initials(it.name)}
                            </div>
                          )}
                        </div>
                      ) : null}

                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{it.name}</div>
                        <div className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{formatPrice(it.price)}</div>
                        <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{it.categoryName}</div>
                      </div>
                    </div>

                    <div className="shrink-0">{addBtn}</div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderHero() {
    return (
      <div className="relative overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white shadow-soft dark:border-white/10 dark:bg-zinc-950">
        <div className="relative h-48 sm:h-56 md:h-64">
          {cover ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/0" />
            </>
          ) : (
            <div className="h-full w-full" style={{ background: "var(--safrah-primary)" }} />
          )}

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <div className="flex items-end justify-between gap-3">
              <div className="flex min-w-0 items-end gap-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[var(--safrah-radius)] border border-white/25 bg-white/90 shadow-card backdrop-blur dark:bg-zinc-950/60">
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logo} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-xs font-semibold text-zinc-600 dark:text-zinc-200">
                      {String(menu?.name || "M").trim().slice(0, 1).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold tracking-wide text-white/80">Sufrah</div>
                  <h1 className="truncate text-2xl font-semibold tracking-tight text-white sm:text-[28px]">{menu?.name ?? "Menu"}</h1>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {menu?.phone ? (
                      <a
                        href={`tel:${normalizePhone(menu.phone)}`}
                        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur transition hover:bg-black/30"
                      >
                        Call
                        <span className="text-white/70">{menu.phone}</span>
                      </a>
                    ) : null}
                    {menu?.whatsapp ? (
                      <a
                        href={`https://wa.me/${normalizeWaNumber(menu.whatsapp)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur transition hover:bg-black/30"
                      >
                        WhatsApp
                        <span className="text-white/70">{menu.whatsapp}</span>
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>

              {!orderingEnabled ? (
                <span className="hidden items-center rounded-full border border-white/20 bg-black/25 px-3 py-1 text-xs font-semibold text-white sm:inline-flex">
                  Ordering disabled
                </span>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => runtime?.setCheckoutOpen(true)}
                  disabled={!runtime || runtime.cartLines.length === 0}
                  className="hidden sm:inline-flex"
                >
                  Cart ({runtime?.cartCount || 0}) · {formatPrice(runtime?.cartTotal || 0)}
                </Button>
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
        {/* Sticky category tabs */}
        {categories.length > 0 ? (
          <div className="sticky top-2 z-20 mt-5">
            <div className="rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white/80 px-2 py-2 shadow-soft backdrop-blur dark:border-white/10 dark:bg-zinc-950/70">
              <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={() => heroRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className={cn(
                    "shrink-0 snap-start rounded-full px-3 py-1.5 text-sm font-medium transition",
                    "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/10",
                  )}
                >
                  Top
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
                        "relative shrink-0 snap-start rounded-full px-3 py-1.5 text-sm font-medium transition",
                        active ? "text-white shadow-sm" : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/10",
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
        ) : null}

        <div className="mt-6 space-y-8">
          {categories.map((cat) => (
            <section
              key={cat.id}
              ref={(el) => {
                if (!el) return;
                sectionRefs.current.set(String(cat.id), el);
              }}
              className="scroll-mt-24 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{cat.name}</h2>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">{(cat.items ?? []).length} item(s)</div>
              </div>

              <div
                className={
                  layout === "list"
                    ? "divide-y divide-zinc-100 overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-zinc-950"
                    : "grid gap-3 md:grid-cols-2"
                }
              >
                {(cat.items ?? []).map((it) => {
                  const id = String(it.id);
                  const unavailable = !it.available;
                  const isGrid = layout !== "list";
                  const metaRow = (
                    <>
                      <div className="flex items-center gap-2">
                        <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{it.name}</div>
                        {!it.available ? (
                          <span className="rounded-full border border-zinc-200/70 bg-white px-2 py-0.5 text-xs font-semibold text-zinc-700 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-200">
                            Unavailable
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{formatPrice(it.price)}</div>
                    </>
                  );
                  const actions = orderingEnabled ? (
                    <button
                      type="button"
                      onClick={() => runtime?.addToCart(id)}
                      disabled={unavailable}
                      className={cn(
                        "inline-flex items-center justify-center rounded-[calc(var(--safrah-radius)-6px)] px-4 py-2 text-sm font-semibold text-white transition",
                        "focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50",
                        "hover:scale-[1.02] active:scale-[0.98]",
                      )}
                      style={{ background: "var(--safrah-primary)" }}
                    >
                      Add
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Internal</span>
                  );

                  return (
                    <div
                      key={id}
                      className={
                        layout === "list"
                          ? `flex items-center justify-between gap-4 px-4 py-3 ${unavailable ? "opacity-70" : ""}`
                          : `group flex flex-col overflow-hidden rounded-[var(--safrah-radius)] border border-zinc-200/70 bg-white shadow-soft transition hover:-translate-y-[1px] hover:shadow-card dark:border-white/10 dark:bg-zinc-950 ${unavailable ? "opacity-70" : ""}`
                      }
                    >
                      {isGrid && showImages ? (
                        <div className="aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-zinc-200/70 bg-zinc-50 dark:border-white/10 dark:bg-white/10">
                          {it.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="grid h-full w-full place-items-center text-lg font-semibold text-zinc-500 dark:text-zinc-300">
                              {initials(it.name)}
                            </div>
                          )}
                        </div>
                      ) : null}

                      {isGrid ? (
                        <div className="flex flex-1 flex-col p-4">
                          <div className="min-w-0 flex-1">{metaRow}</div>
                          <div className="mt-3 flex shrink-0 justify-end">{actions}</div>
                        </div>
                      ) : (
                        <>
                          <div className="flex min-w-0 items-center gap-3">
                            {showImages ? (
                              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[calc(var(--safrah-radius)-6px)] border border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-white/10">
                                {it.image ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                                ) : (
                                  <div className="grid h-full w-full place-items-center text-sm font-semibold text-zinc-500 dark:text-zinc-300">
                                    {initials(it.name)}
                                  </div>
                                )}
                              </div>
                            ) : null}
                            <div className="min-w-0">{metaRow}</div>
                          </div>
                          <div className="shrink-0">{actions}</div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </>
    );
  }

  function renderFooter() {
    return (
      <div className="pt-10 text-center text-xs text-zinc-500 dark:text-zinc-400">
        Powered by <span className="font-semibold text-zinc-700 dark:text-zinc-200">Sufrah</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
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
            })
        : (
            <>
              {renderHero()}
              {renderBanner()}
              {renderFeaturedItems()}
              {renderCategories()}
              {renderFooter()}
            </>
          )}

      {runtime?.error ? (
        <div className="mt-4 rounded-[var(--safrah-radius)] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          {runtime.error}
        </div>
      ) : null}
      {runtime?.success ? (
        <div className="mt-4 rounded-[var(--safrah-radius)] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200">
          <div className="font-semibold">Order placed successfully.</div>
          <div className="mt-1 opacity-90">We’ll contact you shortly.</div>
          {runtime.waLink ? (
            <div className="mt-3">
              <a
                href={runtime.waLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-[calc(var(--safrah-radius)-6px)] bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30"
              >
                Open WhatsApp
              </a>
              <div className="mt-1 text-xs opacity-80">Optional: send the order to the restaurant via WhatsApp.</div>
            </div>
          ) : null}
        </div>
      ) : null}

    </div>
  );
}

