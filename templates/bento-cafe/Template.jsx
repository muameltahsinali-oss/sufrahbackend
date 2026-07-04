"use client";

import { useMemo, useState } from "react";
import { cn } from "../../components/ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import ItemCard from "../_shared/parts/ItemCard";
import Footer from "../_shared/parts/Footer";

const BENTO_PATTERNS = [
  "col-span-2 row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-2 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-2",
];

function BentoTile({ className, children, onClick, image, title, badge }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-amber-200/40 bg-white text-start shadow-sm transition hover:shadow-md",
        className,
      )}
    >
      {image ? (
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-amber-100 via-orange-50 to-rose-50" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
      <div className="relative flex h-full min-h-[88px] flex-col justify-end p-3">
        {badge ? (
          <span className="mb-1 w-fit rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white/90 backdrop-blur-sm">
            {badge}
          </span>
        ) : null}
        <span className="line-clamp-2 text-sm font-semibold leading-snug text-white">{title}</span>
      </div>
      {children}
    </button>
  );
}

export default function BentoCafeTemplate({ menu, categories, settings, runtime, builder }) {
  const { t } = useI18n();
  const extras = settings?.extras && typeof settings.extras === "object" ? settings.extras : {};
  const [activeCategoryId, setActiveCategoryId] = useState(null);

  const cover = resolveAssetUrl(settings?.cover);
  const logo = resolveAssetUrl(settings?.logo);
  const activeCategory = useMemo(
    () => (categories || []).find((c) => String(c.id) === String(activeCategoryId)),
    [categories, activeCategoryId],
  );

  const flatFeatured = useMemo(() => {
    const out = [];
    for (const cat of categories || []) {
      for (const item of cat.items || []) {
        out.push({ ...item, categoryName: cat.name, categoryId: cat.id });
        if (out.length >= 6) return out;
      }
    }
    return out;
  }, [categories]);

  if (activeCategory) {
    return (
      <div className="mx-auto w-full max-w-md bg-[#fff8ef] px-3 pb-24 pt-3 text-zinc-900 sm:max-w-lg">
        <button
          type="button"
          onClick={() => setActiveCategoryId(null)}
          className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-amber-900"
        >
          ← {t("common.back")}
        </button>
        <h2 className="font-serif text-2xl font-semibold text-amber-950">{activeCategory.name}</h2>
        <div className="mt-4 space-y-3">
          {(activeCategory.items || []).map((item) => (
            <ItemCard
              key={String(item.id)}
              item={item}
              settings={settings}
              runtime={runtime}
              variant="list"
              tone="light"
              showImages={settings?.showImages !== false}
              categoryName={activeCategory.name}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md bg-[#fff8ef] px-3 pb-24 pt-3 text-zinc-900 sm:max-w-lg">
      <header className="mb-4 overflow-hidden rounded-2xl border border-amber-200/60 bg-white/80 p-4">
        <div className="flex items-center gap-3">
          {logo ? (
            <img src={logo} alt="" className="h-12 w-12 rounded-xl border border-amber-200 object-cover" />
          ) : null}
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-700/80">Bento Café</p>
            <h1 className="truncate font-serif text-xl font-semibold text-amber-950">{menu?.name}</h1>
            {extras.heroTagline ? (
              <p className="mt-0.5 text-xs text-amber-900/70">{extras.heroTagline}</p>
            ) : null}
          </div>
        </div>
      </header>

      <div className="grid auto-rows-[88px] grid-cols-2 gap-2 sm:gap-2.5">
        {cover ? (
          <BentoTile
            className="col-span-2 row-span-2 min-h-[180px]"
            image={cover}
            title={menu?.name || ""}
            badge={t("tmpl.bento.featured")}
            onClick={() => {}}
          />
        ) : null}

        {(categories || []).slice(0, cover ? 4 : 6).map((cat, idx) => (
          <BentoTile
            key={String(cat.id)}
            className={cn(BENTO_PATTERNS[(cover ? idx : idx + 1) % BENTO_PATTERNS.length], idx === 0 && !cover && "col-span-2 row-span-2 min-h-[180px]")}
            image={resolveAssetUrl(cat.image) || cover}
            title={cat.name}
            badge={(cat.items || []).length ? `${(cat.items || []).length}` : undefined}
            onClick={() => setActiveCategoryId(String(cat.id))}
          />
        ))}
      </div>

      {flatFeatured.length ? (
        <section className="mt-6">
          <h3 className="mb-3 font-serif text-lg font-semibold text-amber-950">{t("tmpl.bento.popular")}</h3>
          <div className="grid grid-cols-2 gap-2">
            {flatFeatured.map((item, idx) => (
              <div key={String(item.id)} className={idx === 0 ? "col-span-2" : ""}>
                <ItemCard
                  item={item}
                  settings={settings}
                  runtime={runtime}
                  variant={idx === 0 ? "poster" : "card"}
                  tone="light"
                  showImages={settings?.showImages !== false}
                  categoryName={item.categoryName}
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-8">
        <Footer tone="light" />
      </div>
    </div>
  );
}
