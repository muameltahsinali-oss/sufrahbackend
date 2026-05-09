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
import TemplateBottomNav from "../_shared/parts/TemplateBottomNav";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";
import { layoutFromSettings } from "../_shared/layoutFromSettings";
import { useTabsCategories } from "../_shared/hooks/useTabsCategories";
import CategoryItemsByLayout from "../_shared/parts/CategoryItemsByLayout";
import { useI18n } from "../../lib/i18n/useI18n";

function normalizeClaySearch(q) {
  return String(q || "").trim().toLowerCase();
}

function clayItemMatches(item, categoryName, q) {
  if (!q) return true;
  const name = String(item?.name || "").toLowerCase();
  const desc = String(item?.description || "").toLowerCase();
  const cat = String(categoryName ?? item?.categoryName ?? "").toLowerCase();
  return name.includes(q) || desc.includes(q) || cat.includes(q);
}

export default function ClayRevealTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const { t, dir } = useI18n();
  const flat = useFlatItems(categories);
  const layoutMode = String(settings?.layoutMode || "appfeed").toLowerCase();
  const categoryMode = String(settings?.categoryMode || "tabswithall").toLowerCase();
  const layoutSig = useMemo(() => layoutFromSettings(settings), [settings]);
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

  const bottomNavRef = useRef(null);

  const filteredCategories = useMemo(() => {
    const q = normalizeClaySearch(query);
    if (!q) return categories || [];
    const out = [];
    for (const cat of categories || []) {
      const catNameLc = String(cat?.name || "").toLowerCase();
      const catMatches = catNameLc.includes(q);
      const raw = cat?.items || [];
      const items = catMatches ? raw : raw.filter((it) => clayItemMatches(it, cat?.name, q));
      if (items.length > 0) out.push({ ...cat, items });
    }
    return out;
  }, [categories, query]);

  const previewCards = useMemo(() => {
    const q = normalizeClaySearch(query);
    const list = flat || [];
    if (!q) return list.slice(0, 2);
    return list.filter((it) => clayItemMatches(it, it.categoryName, q)).slice(0, 2);
  }, [flat, query]);

  const searchMatchCount = useMemo(() => {
    const q = normalizeClaySearch(query);
    if (!q) return 0;
    return filteredCategories.reduce((n, c) => n + (c.items?.length || 0), 0);
  }, [filteredCategories, query]);

  const { tabsCategories, showTabs } = useTabsCategories(filteredCategories, categoryMode);

  const searchEmpty = Boolean(normalizeClaySearch(query)) && filteredCategories.length === 0;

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

  const clayBottomStyle = "floating";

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

  function renderHero(section) {
    const sectionId = section?.id ? String(section.id) : undefined;
    const cfg = resolveHeroConfig(section);
    const words = cfg.title.split(" ");
    const highlight = words.pop() || "";
    const head = words.join(" ");

    const pillCats = (filteredCategories || []).slice(0, 5);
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
          className={cn(
            "relative overflow-hidden rounded-[calc(var(--safrah-radius)+14px)] p-4 shadow-soft ring-1 ring-black/5",
            layoutMode === "appfeed" ? "min-h-[350px]" : "",
          )}
          style={{
            backgroundImage: surfaceBg,
            backgroundColor: "rgb(245 245 245)",
          }}
        >
          <div className="relative z-10">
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
                <form
                  role="search"
                  className="p-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                  }}
                  aria-label={t("search.title")}
                >
                  <div className="flex items-center gap-2 rounded-full bg-zinc-100/80 px-3 py-1 ring-1 ring-transparent transition focus-within:bg-white focus-within:ring-[var(--safrah-primary)]/35">
                    <span className="grid shrink-0 place-items-center text-zinc-400" aria-hidden>
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-4.2-4.2" />
                      </svg>
                    </span>
                    <input
                      type="search"
                      dir={dir}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t("search.placeholder")}
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck={false}
                      inputMode="search"
                      enterKeyHint="search"
                      aria-label={t("search.placeholder")}
                      className="min-h-[44px] min-w-0 flex-1 bg-transparent py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
                    />
                    {normalizeClaySearch(query) ? (
                      <button
                        type="button"
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-200/80 hover:text-zinc-800 active:scale-[0.97]"
                        aria-label={t("common.clear")}
                        onClick={() => setQuery("")}
                      >
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                      </button>
                    ) : null}
                  </div>
                  {normalizeClaySearch(query) && searchMatchCount > 0 ? (
                    <p className="mt-2 px-1 text-xs text-zinc-500" aria-live="polite">
                      {t("search.resultsCount", { count: searchMatchCount })}
                    </p>
                  ) : null}
                </form>
              </div>
            ) : null}

            <div className="mt-4">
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

            <div
              className={cn(
                "mt-4 grid gap-[var(--safrah-space)]",
                layoutSig.cols >= 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2",
              )}
            >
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
          <CategoryItemsByLayout
            items={final}
            categoryName=""
            settings={settings}
            runtime={runtime}
            showImages={showImages}
            tone="light"
            effectiveLayout={layoutSig.effectiveLayout}
            cols={layoutSig.cols}
            isHorizontalRails={layoutSig.isHorizontalRails}
            isAppFeed={layoutSig.isAppFeed}
          />
        </div>
      );
    }
    if (s.type === "categories") {
      const listTitle = String(s?.props?.listTitle || "Menu");
      const listActionText = String(s?.props?.listActionText || "See all");
      return (
        <div ref={categoriesRef}>
          <SectionHeaderRow sectionId={s.id} title={listTitle} actionText={listActionText} builder={builder} builderEnabled={builderEnabled} />
          {showTabs ? (
            <CategoryTabs categories={tabsCategories} activeId={activeId} onSelect={(id) => (String(id) === "__all__" ? smoothTo(categoriesRef, homeRef) : scrollTo(id))} tone="light" className="mt-2" />
          ) : null}
          {searchEmpty ? (
            <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft ring-1 ring-black/5">
              {t("search.noResults")}
            </div>
          ) : (
            <div className="mt-4 space-y-6">
              {filteredCategories.map((cat) => (
                <section
                  key={String(cat.id)}
                  ref={(el) => {
                    if (el && sectionRefs?.current) sectionRefs.current.set(String(cat.id), el);
                  }}
                  className={cn(
                    "space-y-3",
                    categoryMode === "nested" ? "border-s-2 border-zinc-200 ps-4 ms-1" : null,
                  )}
                >
                  <SectionHeaderRow sectionId={s.id} title={String(cat.name || "Category")} actionText={listActionText} builder={builder} builderEnabled={false} className="mb-2 mt-0" />
                  <CategoryItemsByLayout
                    items={cat.items || []}
                    categoryName={cat.name}
                    settings={settings}
                    runtime={runtime}
                    showImages={showImages}
                    tone="light"
                    effectiveLayout={layoutSig.effectiveLayout}
                    cols={layoutSig.cols}
                    isHorizontalRails={layoutSig.isHorizontalRails}
                    isAppFeed={layoutSig.isAppFeed}
                  />
                </section>
              ))}
            </div>
          )}
        </div>
      );
    }
    if (s.type === "footer") return <div ref={footerRef}><Footer tone="light" /></div>;
    return renderUniversalSection(s, { tone: "light", settings, runtime, builder, builderEnabled, categories: filteredCategories, activeCategoryId: activeId, onSelectCategory: scrollTo, flatItems: flat, bottomNavActiveKey: activeBottom, onBottomNavNavigate: handleBottomNav, bottomNavDisabled: true });
  }

  return (
    <div
      className={cn("relative mx-auto w-full max-w-md px-3 pb-24 pt-4 sm:max-w-lg sm:px-4 lg:max-w-xl lg:px-5")}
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
              <div className="mt-4 rounded-[var(--safrah-radius)] bg-white p-6 text-center text-sm text-zinc-600 shadow-soft ring-1 ring-black/5">
                {t("search.noResults")}
              </div>
            ) : (
              <div ref={categoriesRef}>
                <SectionHeaderRow sectionId={undefined} title="Menu" actionText="See all" builder={builder} builderEnabled={builderEnabled} />
                <div className="mt-4 space-y-6">
                  {filteredCategories.map((cat) => (
                    <section
                      key={String(cat.id)}
                      className={cn("space-y-3", categoryMode === "nested" ? "border-s-2 border-zinc-200 ps-4 ms-1" : null)}
                    >
                      <SectionHeaderRow sectionId={undefined} title={String(cat.name || "Category")} actionText="See all" builder={builder} builderEnabled={false} className="mb-2 mt-0" />
                      <CategoryItemsByLayout
                        items={cat.items || []}
                        categoryName={cat.name}
                        settings={settings}
                        runtime={runtime}
                        showImages={showImages}
                        tone="light"
                        effectiveLayout={layoutSig.effectiveLayout}
                        cols={layoutSig.cols}
                        isHorizontalRails={layoutSig.isHorizontalRails}
                        isAppFeed={layoutSig.isAppFeed}
                      />
                    </section>
                  ))}
                </div>
              </div>
            )}
            <div ref={footerRef}><Footer tone="light" /></div>
          </>
        }
      />

      <TemplateBottomNav
        ref={bottomNavRef}
        props={{
          style: clayBottomStyle,
          items: [
            { id: "home", target: "home", icon: "home", label: "Home" },
            { id: "popular", target: "popular", icon: "heart", label: "Popular" },
            { id: "cart", target: "cart", icon: "cart", label: "Cart" },
            { id: "account", target: "account", icon: "user", label: "Profile" },
          ],
        }}
        activeKey={activeBottom}
        onNavigate={handleBottomNav}
        cartCount={cartCount}
        tone="light"
        contained={builderEnabled}
      />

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
