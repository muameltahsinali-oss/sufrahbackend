"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "../../components/ui/cn";
import EditableText from "../../components/menu/builder/EditableText";
import { useFlatItems } from "../_shared/hooks/useFlatItems";
import { useScrollSpy } from "../_shared/hooks/useScrollSpy";
import { useLocaleStore } from "../../store/localeStore";
import { useHydrationSafeLocale } from "../../lib/hooks/useHydrationSafeLocale";
import { formatPrice } from "../_shared/utils/formatPrice";
import { initials } from "../_shared/utils/initials";
import { hasItemCustomization } from "../_shared/utils/hasItemCustomization";
import Footer from "../_shared/parts/Footer";
import SectionsPipe from "../_shared/parts/SectionsPipe";
import SectionHeaderRow from "../_shared/parts/SectionHeaderRow";
import NotificationsBell from "../_shared/parts/NotificationsBell";
import RestaurantProfileSheet from "../_shared/parts/RestaurantProfileSheet";
import OrderStatusSheet from "../_shared/parts/OrderStatusSheet";
import SearchSheet from "../_shared/parts/SearchSheet";
import { renderUniversalSection } from "../_shared/parts/renderUniversalSection";

/**
 * Dish Editorial — minimal black-and-white editorial template.
 *
 * Inspired by premium delivery/lookbook UIs: large serif headlines,
 * outline category pills, horizontal item cards with image+description+
 * price+plus, and a compact bottom nav with stacked icon/label and an
 * active dot indicator. Supports a `dark` tone via `extras.tone`.
 *
 * @param {import('../_shared/propsContract').TemplateProps} props
 */
export default function DishEditorialTemplate({ menu, categories, settings, runtime, builder }) {
  const builderEnabled = Boolean(builder?.enabled);
  const flat = useFlatItems(categories);
  const storeLocale = useLocaleStore((s) => s.locale);
  const locale = useHydrationSafeLocale(storeLocale);

  const categoryMode = String(settings?.categoryMode || "tabswithall").toLowerCase();
  const showImages = Boolean(settings?.showImages ?? true);
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const tone = String(extras.tone || "light").toLowerCase() === "dark" ? "dark" : "light";
  const isDark = tone === "dark";

  const [activeBottom, setActiveBottom] = useState("home");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activePill, setActivePill] = useState("__all__");

  const cartCount = Number(runtime?.cartCount || 0);
  const hasActiveOrder = Boolean(runtime?.lastOrderId);

  const ids = (categories || []).map((c) => String(c.id));
  const { sectionRefs, activeId, scrollTo } = useScrollSpy(ids);

  const homeRef = useRef(null);
  const categoriesRef = useRef(null);
  const footerRef = useRef(null);

  const visibleCategories = useMemo(() => {
    if (activePill === "__all__") return categories || [];
    return (categories || []).filter((c) => String(c.id) === String(activePill));
  }, [categories, activePill]);

  const pillCategories = useMemo(() => {
    const base = (categories || []).map((c) => ({ id: String(c.id), name: String(c.name || "") }));
    if (categoryMode !== "tabswithall") return base;
    return [{ id: "__all__", name: "All" }, ...base];
  }, [categories, categoryMode]);

  const sectionTitle = useMemo(() => {
    if (activePill === "__all__") return "All";
    const found = (categories || []).find((c) => String(c.id) === String(activePill));
    return String(found?.name || "All");
  }, [activePill, categories]);

  function smoothTo(ref, fallback) {
    const target = ref?.current || fallback?.current || null;
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleBottomNav(key) {
    const k = String(key || "").toLowerCase();
    if (k === "home") smoothTo(homeRef);
    else if (k === "search") setSearchOpen(true);
    else if (k === "cart") {
      if (runtime?.orderingEnabled && runtime?.setCheckoutOpen) runtime.setCheckoutOpen(true);
      else smoothTo(categoriesRef, homeRef);
    } else if (k === "restaurant") setProfileOpen(true);
    setActiveBottom(k);
  }

  function handlePrimaryCta() {
    if (cartCount > 0 && runtime?.setCheckoutOpen) {
      runtime.setCheckoutOpen(true);
      return;
    }
    smoothTo(categoriesRef, homeRef);
  }

  function handleAddItem(item) {
    if (!runtime || !item) return;
    if (typeof runtime.itemNeedsConfig === "function" && runtime.itemNeedsConfig(item)) {
      runtime.openCustomize?.(String(item.id));
      return;
    }
    if (hasItemCustomization(item)) {
      runtime.openCustomize?.(String(item.id));
      return;
    }
    runtime.addToCart?.(String(item.id));
  }

  function handleSearchSelect(item) {
    if (!item) return;
    const cat = (categories || []).find((c) =>
      (c.items || []).some((it) => String(it.id) === String(item.id)),
    );
    if (cat) {
      setActivePill("__all__");
      setTimeout(() => scrollTo(String(cat.id)), 50);
    }
  }

  // Surfaces switch with tone but layout stays identical.
  const rootBg = isDark ? "bg-zinc-950 text-zinc-50" : "bg-white text-zinc-900";
  const hairline = isDark ? "border-white/10" : "border-zinc-200";
  const cardBg = isDark ? "bg-zinc-900 border border-white/10" : "bg-white border border-zinc-200";
  const mutedText = isDark ? "text-white/65" : "text-zinc-600";
  const labelText = isDark ? "text-white/55" : "text-zinc-500";
  const ctaBg = isDark ? "bg-white text-zinc-900" : "bg-zinc-950 text-white";

  function renderHeader() {
    return (
      <header className={cn("flex items-center justify-between gap-3 pt-2", "ltr:pl-0 rtl:pr-0")}>
        <div className="flex items-center gap-2">
          <div className={cn("h-9 w-9 overflow-hidden rounded-full", isDark ? "bg-white/10" : "bg-zinc-100")}>
            {settings?.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={String(settings.logo)} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-[10px] font-bold">
                {String(menu?.name || "S").slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <div className="font-serif text-2xl leading-none tracking-tight">
            {String(menu?.name || "Dish")}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveOrder ? (
            <NotificationsBell tone={tone} hasActive onClick={() => setNotificationsOpen(true)} />
          ) : null}
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-label="Open menu"
            className={cn(
              "grid h-10 w-10 place-items-center rounded-full",
              isDark ? "text-white hover:bg-white/10" : "text-zinc-900 hover:bg-zinc-100",
            )}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </svg>
          </button>
        </div>
      </header>
    );
  }

  function renderHero(section) {
    const sectionId = section?.id ? String(section.id) : undefined;
    const sectionProps = section?.props && typeof section.props === "object" ? section.props : {};
    const title = String(sectionProps.title || extras.heroTitle || "Delicious Food Is Waiting");
    const subtitle = String(sectionProps.subtitle || extras.heroSubtitle || "");
    const ctaLabel = String(sectionProps.ctaLabel || extras.heroCtaLabel || "Order now");

    function commit(patch) {
      if (!builderEnabled) return;
      if (sectionId) {
        builder?.updateSectionProps?.(sectionId, patch);
        return;
      }
      const next = { ...extras };
      if ("title" in patch) next.heroTitle = String(patch.title || "");
      if ("subtitle" in patch) next.heroSubtitle = String(patch.subtitle || "");
      if ("ctaLabel" in patch) next.heroCtaLabel = String(patch.ctaLabel || "");
      builder?.updateSettings?.({ extras: next });
    }

    return (
      <div ref={homeRef} className="space-y-6 pt-6">
        <div className="space-y-3 text-center">
          <EditableText
            enabled={builderEnabled}
            value={title}
            as="h1"
            className="font-serif text-[40px] leading-[1.04] tracking-tight sm:text-[48px]"
            onCommit={(v) => commit({ title: String(v || "") })}
          />
          {subtitle || builderEnabled ? (
            <EditableText
              enabled={builderEnabled}
              value={subtitle}
              className={cn("mx-auto max-w-md text-sm leading-relaxed", mutedText)}
              onCommit={(v) => commit({ subtitle: String(v || "") })}
            />
          ) : null}
        </div>
        <button
          type="button"
          onClick={handlePrimaryCta}
          className={cn(
            "group flex h-14 w-full items-center justify-center rounded-2xl text-sm font-extrabold uppercase tracking-[0.18em] transition",
            "active:scale-[0.99] motion-reduce:active:scale-100",
            ctaBg,
            "hover:opacity-95",
          )}
        >
          {builderEnabled ? (
            <EditableText
              enabled={builderEnabled}
              value={ctaLabel}
              className="inline-block"
              onCommit={(v) => commit({ ctaLabel: String(v || "") })}
            />
          ) : (
            <span>{ctaLabel}</span>
          )}
        </button>
      </div>
    );
  }

  function renderPills() {
    return (
      <div className={cn("flex snap-x snap-mandatory gap-2 overflow-x-auto py-2", "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden")}>
        {pillCategories.map((p) => {
          const active = String(activePill) === String(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActivePill(String(p.id));
                if (p.id !== "__all__") {
                  setTimeout(() => scrollTo(String(p.id)), 30);
                }
              }}
              className={cn(
                "shrink-0 snap-start rounded-full border px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.16em] transition",
                "active:scale-[0.98] motion-reduce:active:scale-100",
                active
                  ? isDark
                    ? "border-white bg-white text-zinc-900"
                    : "border-zinc-900 bg-zinc-900 text-white"
                  : isDark
                    ? "border-white/25 text-white/75 hover:border-white/45 hover:text-white"
                    : "border-zinc-300 text-zinc-700 hover:border-zinc-400 hover:text-zinc-900",
              )}
            >
              {p.name}
            </button>
          );
        })}
      </div>
    );
  }

  function renderCard(item, categoryName) {
    const orderingEnabled = Boolean(runtime?.orderingEnabled);
    const customizable = hasItemCustomization(item);
    const unavailable = !item?.available;
    return (
      <div
        key={String(item.id)}
        className={cn(
          "flex items-center gap-3 rounded-2xl p-3 shadow-soft transition",
          "hover:-translate-y-[1px] motion-reduce:hover:translate-y-0",
          cardBg,
          unavailable ? "opacity-60" : null,
        )}
      >
        {showImages ? (
          <div className={cn("h-20 w-20 shrink-0 overflow-hidden rounded-xl", isDark ? "bg-white/5" : "bg-zinc-100")}>
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={String(item.image)} alt="" className="h-full w-full object-cover" loading="lazy" />
            ) : (
              <div className="grid h-full w-full place-items-center text-sm font-semibold opacity-60">
                {initials(item.name)}
              </div>
            )}
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="font-serif text-base leading-tight">{item.name}</div>
          {item.description ? (
            <div className={cn("mt-0.5 line-clamp-2 text-xs leading-snug", mutedText)}>
              {item.description}
            </div>
          ) : categoryName ? (
            <div className={cn("mt-0.5 text-[10px] uppercase tracking-wider", labelText)}>
              {categoryName}
            </div>
          ) : null}
          <div className="mt-1 text-sm font-extrabold">
            {formatPrice(item.price, settings, locale)}
          </div>
        </div>
        {orderingEnabled && !unavailable ? (
          <button
            type="button"
            onClick={() => handleAddItem(item)}
            aria-label={customizable ? "Customize" : "Add"}
            className={cn(
              "grid h-11 w-11 shrink-0 place-items-center rounded-full text-base font-bold transition",
              "active:scale-[0.95] motion-reduce:active:scale-100",
              isDark ? "bg-white text-zinc-900 hover:opacity-95" : "bg-zinc-900 text-white hover:opacity-95",
            )}
          >
            +
          </button>
        ) : null}
      </div>
    );
  }

  function renderCategoriesBlock() {
    return (
      <div ref={categoriesRef} className="space-y-4 pt-2">
        {renderPills()}
        <SectionHeaderRow
          sectionId={undefined}
          title={sectionTitle}
          builder={builder}
          builderEnabled={false}
          className="mb-2 mt-2"
        />
        <div className="space-y-3">
          {visibleCategories.map((cat) => (
            <section
              key={String(cat.id)}
              ref={(el) => {
                if (el && sectionRefs?.current) sectionRefs.current.set(String(cat.id), el);
              }}
              className="space-y-3"
            >
              {activePill === "__all__" ? (
                <div className={cn("pt-2 font-serif text-2xl tracking-tight")}>{cat.name}</div>
              ) : null}
              <div className="space-y-3">
                {(cat.items || []).map((it) => renderCard(it, cat.name))}
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  function renderSection(s) {
    if (s.type === "hero") return renderHero(s);
    if (s.type === "categories") return renderCategoriesBlock();
    if (s.type === "footer")
      return (
        <div ref={footerRef}>
          <Footer tone={tone} />
        </div>
      );
    return renderUniversalSection(s, {
      tone,
      settings,
      runtime,
      builder,
      builderEnabled,
      categories,
      activeCategoryId: activeId,
      onSelectCategory: scrollTo,
      flatItems: flat,
      bottomNavActiveKey: activeBottom,
      onBottomNavNavigate: ({ key }) => handleBottomNav(key),
    });
  }

  // Bottom nav items with paired icons (outline + filled feel via stroke width).
  const navItems = [
    { key: "home", label: "Home" },
    { key: "search", label: "Search" },
    { key: "cart", label: "Cart" },
    { key: "restaurant", label: "Restaurant" },
  ];

  function NavIcon({ name, active }) {
    const stroke = active ? 2.2 : 1.7;
    if (name === "home")
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5 12 4l9 6.5" />
          <path d="M6.5 9.5V20h11V9.5" />
        </svg>
      );
    if (name === "search")
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    if (name === "cart")
      return (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="20" r="1.6" />
          <circle cx="18" cy="20" r="1.6" />
          <path d="M3 4h2l2.1 11h11.7l1.6-7H7" />
        </svg>
      );
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 21V10l8-6 8 6v11" />
        <path d="M9 21v-7h6v7" />
      </svg>
    );
  }

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-md px-4 pb-32 pt-3 sm:max-w-lg sm:px-5 lg:max-w-xl",
        rootBg,
      )}
    >
      {renderHeader()}

      <SectionsPipe
        sections={settings?.sections}
        renderSection={renderSection}
        builder={builder}
        fallback={
          <>
            {renderHero()}
            {renderCategoriesBlock()}
            <div ref={footerRef}>
              <Footer tone={tone} />
            </div>
          </>
        }
      />

      <div className="fixed inset-x-0 bottom-0 z-30">
        <div className={cn("mx-auto w-full max-w-md px-3 pb-3 sm:max-w-lg sm:px-4 lg:max-w-xl")}>
          <div
            className={cn(
              "relative overflow-hidden rounded-2xl border shadow-card",
              isDark ? "border-white/10 bg-zinc-950" : "border-zinc-200 bg-white",
            )}
          >
            <div className={cn("flex items-stretch", isDark ? "text-white" : "text-zinc-900")}>
              {navItems.map((item) => {
                const active = String(activeBottom) === String(item.key);
                const isCart = item.key === "cart";
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleBottomNav(item.key)}
                    aria-label={item.label}
                    className={cn(
                      "relative flex min-h-[64px] flex-1 flex-col items-center justify-center gap-1 px-2 py-2",
                      "transition duration-200 [transition-timing-function:cubic-bezier(0.2,0.9,0.2,1)]",
                      "active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
                      active ? "" : isDark ? "text-white/55" : "text-zinc-500",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-1.5 h-1.5 w-1.5 rounded-full transition-opacity duration-200",
                        active ? "opacity-100" : "opacity-0",
                        isDark ? "bg-white" : "bg-zinc-900",
                      )}
                    />
                    <span
                      className={cn(
                        "relative grid h-7 w-7 place-items-center transition-transform duration-200 [transition-timing-function:cubic-bezier(0.2,0.9,0.2,1)]",
                        "motion-reduce:transition-none",
                        active ? "-translate-y-[1px]" : "translate-y-0",
                      )}
                    >
                      <NavIcon name={item.key} active={active} />
                      {isCart && cartCount > 0 ? (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute -right-2 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none",
                            isDark ? "bg-white text-zinc-900" : "bg-zinc-900 text-white",
                          )}
                        >
                          {cartCount > 9 ? "9+" : cartCount}
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-extrabold uppercase tracking-[0.14em]",
                        active ? "" : "opacity-80",
                      )}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <RestaurantProfileSheet
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        menu={menu}
        settings={settings}
        templateId="dish-editorial"
      />
      <OrderStatusSheet
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        menu={menu}
        runtime={runtime}
      />
      <SearchSheet
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        flatItems={flat}
        settings={settings}
        runtime={runtime}
        onSelect={handleSearchSelect}
      />
    </div>
  );
}
