"use client";

import { useMemo } from "react";
import { cn } from "../../components/ui/cn";
import SectionShell from "../../components/menu/builder/SectionShell";
import EditableText from "../../components/menu/builder/EditableText";

function formatPrice(value) {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "-";
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(num);
}

function initials(name) {
  const s = String(name || "").trim();
  return (s[0] || "M").toUpperCase();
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

export default function LuxuryTemplate({ menu, categories, settings, runtime, builder }) {
  const sections = Array.isArray(settings?.sections) ? settings.sections : [];
  const builderEnabled = Boolean(builder?.enabled);
  const cover = String(settings?.cover || "");
  const logo = String(settings?.logo || "");
  const showImages = Boolean(settings?.showImages);
  const layout = String(settings?.layout || "grid");

  const flat = useMemo(() => {
    const out = [];
    for (const c of categories) {
      for (const it of c.items ?? []) out.push({ ...it, categoryName: c.name });
    }
    return out;
  }, [categories]);

  function renderHero() {
    return (
      <div className="relative overflow-hidden rounded-[var(--safrah-radius)] border border-white/10 bg-zinc-950 shadow-card">
        <div className="absolute inset-0">
          {cover ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt="" className="h-full w-full object-cover opacity-70" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/10" />
            </>
          ) : (
            <div className="h-full w-full" style={{ background: "radial-gradient(60% 70% at 50% 20%, rgba(255,255,255,.10), transparent 60%)" }} />
          )}
        </div>

        <div className="relative p-7 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80">
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: "var(--safrah-primary)" }} />
              قائمة فاخرة
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div className="h-16 w-16 overflow-hidden rounded-[calc(var(--safrah-radius)-2px)] border border-white/15 bg-white/10">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center text-sm font-semibold text-white/80">
                    {initials(menu?.name)}
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl" style={{ letterSpacing: "-0.02em" }}>
                  {menu?.name || "القائمة"}
                </h1>
                <div className="mt-2 text-sm text-white/70">
                  {menu?.phone ? <span className="mx-2">{menu.phone}</span> : null}
                  {menu?.whatsapp ? <span className="mx-2">{menu.whatsapp}</span> : null}
                </div>
              </div>
            </div>

            <div className="mt-6 max-w-2xl text-sm text-white/70">
              أصناف مختارة بعناية لتجربة راقية. اختر التصنيف المناسب للاستكشاف.
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderBanner(props, sectionId) {
    const sk = sectionId || "banner";
    const title = String(props?.title || "عرض خاص");
    const subtitle = String(props?.subtitle || "");
    const ctaLabel = String(props?.ctaLabel || "").trim();
    const ctaHref = String(props?.ctaHref || "").trim();

    return (
      <div className="mt-6 overflow-hidden rounded-[var(--safrah-radius)] border border-white/10 bg-zinc-950 shadow-soft">
        <div className="p-6 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <EditableText
                enabled={builderEnabled}
                value={title}
                className="text-sm font-semibold text-white"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
              />
              <EditableText
                enabled={builderEnabled}
                value={subtitle}
                placeholder="Subtitle…"
                className="mt-1 text-sm text-white/70"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { subtitle: String(v || "") })}
              />
            </div>
            {ctaLabel && ctaHref ? (
              <a
                href={ctaHref}
                className="inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-semibold text-white transition hover:opacity-95"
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
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  function renderFeaturedItems(props, sectionId) {
    const sk = sectionId || "featuredItems";
    const title = String(props?.title || "الأصناف المميزة");
    const maxItems = Math.max(1, Math.min(24, Number(props?.maxItems || 6)));
    const wanted = Array.isArray(props?.itemIds) ? props.itemIds.map(String) : [];

    const all = flat;
    const byId = new Map(all.map((it) => [String(it.id), it]));
    const picked = wanted.length ? wanted.map((id) => byId.get(id)).filter(Boolean) : all.slice(0, maxItems);
    const final = picked.slice(0, maxItems);
    if (!final.length) return null;

    return (
      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            <span className="mr-2 inline-block h-2 w-2 rounded-full align-middle" style={{ background: "var(--safrah-primary)" }} />
            <EditableText
              enabled={builderEnabled}
              value={title}
              className="inline text-base font-semibold text-white"
              onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
              as="span"
            />
          </h2>
          <div className="text-xs text-white/60">{final.length} صنف</div>
        </div>

        <div className={layout === "list" ? "grid gap-4" : "grid gap-4 md:grid-cols-2"}>
          {final.map((it) => {
            const unavailable = !it.available;
            const customizable = hasItemCustomization(it);
            const isGrid = layout !== "list";
            const addBtn =
              it.available && runtime?.orderingEnabled ? (
                <button
                  type="button"
                  onClick={() => runtime.addToCart(String(it.id))}
                  className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-95"
                  style={{ background: "var(--safrah-primary)" }}
                >
                  {customizable ? "تخصيص" : "إضافة"}
                </button>
              ) : null;

            return (
              <div
                key={it.id}
                className={cn(
                  isGrid
                    ? "group flex flex-col overflow-hidden rounded-[var(--safrah-radius)] border border-white/10 bg-zinc-950 shadow-soft transition hover:-translate-y-[1px] hover:shadow-card"
                    : "group flex items-center justify-between gap-4 rounded-[var(--safrah-radius)] border border-white/10 bg-zinc-950 p-5 shadow-soft transition hover:-translate-y-[1px] hover:shadow-card",
                  unavailable ? "opacity-60" : null,
                )}
              >
                {isGrid && showImages ? (
                  <div className="aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-white/10 bg-white/5">
                    {it.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-lg font-semibold text-white/70">
                        {initials(it.name)}
                      </div>
                    )}
                  </div>
                ) : null}

                {isGrid ? (
                  <div className="flex flex-1 flex-col p-5">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-white">{it.name}</div>
                      <div className="mt-1 text-sm font-semibold text-white/90">{formatPrice(it.price)}</div>
                      <div className="mt-1 text-xs text-white/60">
                        {it.categoryName}
                        {customizable ? " · قابل للتخصيص" : ""}
                      </div>
                    </div>
                    <div className="mt-3 flex shrink-0 justify-end">{addBtn}</div>
                  </div>
                ) : (
                  <>
                    <div className="flex min-w-0 items-center gap-4">
                      {showImages ? (
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[calc(var(--safrah-radius)-6px)] border border-white/10 bg-white/5">
                          {it.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="grid h-full w-full place-items-center text-sm font-semibold text-white/70">
                              {initials(it.name)}
                            </div>
                          )}
                        </div>
                      ) : null}
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">{it.name}</div>
                        <div className="mt-1 text-sm font-semibold text-white/90">{formatPrice(it.price)}</div>
                        <div className="mt-1 text-xs text-white/60">
                          {it.categoryName}
                          {customizable ? " · قابل للتخصيص" : ""}
                        </div>
                      </div>
                    </div>
                    {addBtn}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderCategories() {
    return (
      <div className="mt-8 space-y-10" style={{ gap: "var(--safrah-space)" }}>
        {categories.map((cat) => (
          <section key={cat.id}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-zinc-100">
                <span className="mr-2 inline-block h-2 w-2 rounded-full align-middle" style={{ background: "var(--safrah-primary)" }} />
                {cat.name}
              </h2>
              <div className="text-xs text-white/60">{(cat.items ?? []).length} صنف</div>
            </div>

            <div
              className={
                layout === "list"
                  ? "divide-y divide-white/10 overflow-hidden rounded-[var(--safrah-radius)] border border-white/10 bg-zinc-950"
                  : "grid gap-4 md:grid-cols-2"
              }
            >
              {(cat.items ?? []).map((it) => {
                const unavailable = !it.available;
                const customizable = hasItemCustomization(it);
                const isGrid = layout !== "list";
                const rightSlot = !it.available ? (
                  <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-semibold text-white/80">
                    غير متوفر
                  </span>
                ) : runtime?.orderingEnabled ? (
                  <button
                    type="button"
                    onClick={() => runtime.addToCart(String(it.id))}
                    className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-95"
                    style={{ background: "var(--safrah-primary)" }}
                  >
                    {customizable ? "تخصيص" : "إضافة"}
                  </button>
                ) : (
                  <span
                    className="shrink-0 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/85"
                    style={{ boxShadow: "inset 0 0 0 1px rgba(0,0,0,.15)" }}
                  >
                    {it.categoryName}
                  </span>
                );

                return (
                  <div
                    key={it.id}
                    className={
                      layout === "list"
                        ? cn("flex items-center justify-between gap-4 px-4 py-4", unavailable ? "opacity-60" : null)
                        : cn(
                            "group flex flex-col overflow-hidden rounded-[var(--safrah-radius)] border border-white/10 bg-zinc-950 shadow-soft transition hover:-translate-y-[1px] hover:shadow-card",
                            unavailable ? "opacity-60" : null,
                          )
                    }
                  >
                    {isGrid && showImages ? (
                      <div className="aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-white/10 bg-white/5">
                        {it.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <div className="grid h-full w-full place-items-center text-lg font-semibold text-white/70">
                            {initials(it.name)}
                          </div>
                        )}
                      </div>
                    ) : null}

                    {isGrid ? (
                      <div className="flex flex-1 flex-col p-5">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-white">{it.name}</div>
                          <div className="mt-1 text-sm font-semibold text-white/90">{formatPrice(it.price)}</div>
                          {customizable ? (
                            <div className="mt-1 text-[11px] text-white/45">خصص الصنف قبل الإضافة</div>
                          ) : null}
                        </div>
                        <div className="mt-3 flex shrink-0 justify-end">{rightSlot}</div>
                      </div>
                    ) : (
                      <>
                        <div className="flex min-w-0 items-center gap-4">
                          {showImages ? (
                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[calc(var(--safrah-radius)-6px)] border border-white/10 bg-white/5">
                              {it.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={String(it.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
                              ) : (
                                <div className="grid h-full w-full place-items-center text-sm font-semibold text-white/70">
                                  {initials(it.name)}
                                </div>
                              )}
                            </div>
                          ) : null}
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-white">{it.name}</div>
                            <div className="mt-1 text-sm font-semibold text-white/90">{formatPrice(it.price)}</div>
                            {customizable ? (
                              <div className="mt-1 text-[11px] text-white/45">خصص الصنف قبل الإضافة</div>
                            ) : null}
                          </div>
                        </div>
                        {rightSlot}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    );
  }

  function renderFooter() {
    return (
      <div className="mt-10 text-center text-xs text-zinc-500">
        مشغّل بواسطة <span className="font-semibold text-zinc-300">سفرة</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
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
    </div>
  );
}

