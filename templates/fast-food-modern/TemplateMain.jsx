"use client";

import { useMemo, useRef, useState } from "react";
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

export default function FastFoodModernTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const categoryMode = String(settings?.categoryMode || "tabs").toLowerCase();
  const showImages = Boolean(settings?.showImages);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};

  const [query, setQuery] = useState("");
  const [activeBottom, setActiveBottom] = useState("home");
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
      title: String(sectionProps.title || extras.heroTitle || "Choose Your Favorite Food"),
      searchEnabled: Boolean(sectionProps.searchEnabled ?? extras.searchEnabled ?? true),
    };
  }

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
            <ItemCard item={it} settings={settings} runtime={runtime} variant="card" tone="light" showImages={showImages} categoryName={catName} />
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

    return (
      <div ref={homeRef} className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-12 w-12 overflow-hidden rounded-full bg-zinc-100 shadow-soft">
            {settings?.logo ? (
              <img src={String(settings.logo)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-xs font-semibold text-zinc-500">{String(menu?.name || "SF").slice(0, 2).toUpperCase()}</div>
            )}
          </div>
          <NotificationsBell
            tone="light"
            hasActive={hasActiveOrder}
            onClick={() => setNotificationsOpen(true)}
          />
        </div>
        <div className="space-y-1">
          <EditableText enabled={builderEnabled} value={head} className="text-[40px] leading-[1.02] font-black tracking-tight text-zinc-900" as="h1" onCommit={(v) => updateHeroValue(sectionId, { title: `${String(v || "").trim()} ${highlight}`.trim() })} />
          <div className="text-[40px] leading-[1.02] font-black tracking-tight" style={{ color: "var(--safrah-primary)" }}>{highlight}</div>
        </div>
        {cfg.searchEnabled ? (
          <div className="rounded-[var(--safrah-radius)] bg-white shadow-soft">
            <div className="flex items-center gap-3">
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="h-11 w-full rounded-full bg-zinc-100 px-5 text-sm outline-none transition focus:ring-2 focus:ring-[var(--safrah-primary)]" />
              <button type="button" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white shadow-soft" style={{ background: "var(--safrah-primary)" }} aria-label="Filter options">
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
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return <div>{renderHero(s)}</div>;
    if (s.type === "banner") return <Banner props={s.props} sectionId={s.id} builder={builder} builderEnabled={builderEnabled} tone="light" variant="soft" defaultTitle="Mobile deals" />;
    if (String(s.type).toLowerCase() === "featureditems") {
      const listTitle = String(s?.props?.listTitle || "Popular Food");
      const listActionText = String(s?.props?.listActionText || "See All");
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
      const listTitle = String(s?.props?.listTitle || "Nearest");
      const listActionText = String(s?.props?.listActionText || "See All");
      return (
        <div ref={categoriesRef}>
          <SectionHeaderRow sectionId={s.id} title={listTitle} actionText={listActionText} builder={builder} builderEnabled={builderEnabled} />
          {categoryMode !== "allonly" ? (
            <CategoryTabs categories={tabsCategories} activeId={activeId} onSelect={(id) => (String(id) === "__all__" ? smoothTo(categoriesRef, homeRef) : scrollTo(id))} tone="light" className="mt-2" />
          ) : null}
          {searchEmpty ? (
            <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft">لا توجد نتائج مطابقة للبحث.</div>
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
    <div className={cn("mx-auto w-full max-w-md px-3 pb-24 pt-4 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5")}>
      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
            {searchEmpty ? (
              <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft">لا توجد نتائج مطابقة للبحث.</div>
            ) : (
              <div ref={categoriesRef}>
                <SectionHeaderRow sectionId={undefined} title="Nearest" actionText="See All" builder={builder} builderEnabled={builderEnabled} />
                <div className="mt-4 space-y-6">
                  {filteredCategories.map((cat) => (
                    <section key={String(cat.id)} className="space-y-3">
                      <SectionHeaderRow sectionId={undefined} title={String(cat.name || "Category")} actionText="See All" builder={builder} builderEnabled={false} className="mb-2 mt-0" />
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

      <RestaurantProfileSheet
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        menu={menu}
        settings={settings}
        templateId="fast-food-modern"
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
