"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

const DISMISS_KEY = "mallDash.setup.dismissed";

function readDismissed() {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * @param {{
 *   mall?: { logo?: string, cover_image?: string, description?: string, slug?: string } | null,
 *   hasCategory?: boolean,
 *   hasActiveRestaurant?: boolean,
 * }} props
 */
export default function MallSetupChecklist({ mall, hasCategory = false, hasActiveRestaurant = false }) {
  const { t } = useI18n();
  const [dismissed, setDismissed] = useState(readDismissed);

  const items = useMemo(
    () => [
      {
        key: "logo",
        done: Boolean(mall?.logo),
        label: t("mallDash.setup.logo"),
        href: "/mall-dashboard/settings",
      },
      {
        key: "cover",
        done: Boolean(mall?.cover_image),
        label: t("mallDash.setup.cover"),
        href: "/mall-dashboard/settings",
      },
      {
        key: "description",
        done: Boolean(mall?.description?.trim()),
        label: t("mallDash.setup.description"),
        href: "/mall-dashboard/settings",
      },
      {
        key: "category",
        done: hasCategory,
        label: t("mallDash.setup.category"),
        href: "/mall-dashboard/categories",
      },
      {
        key: "restaurant",
        done: hasActiveRestaurant,
        label: t("mallDash.setup.restaurant"),
        href: "/mall-dashboard/restaurants",
      },
      {
        key: "qr",
        done: false,
        label: t("mallDash.setup.qr"),
        href: "/mall-dashboard/qr",
      },
    ],
    [mall, hasCategory, hasActiveRestaurant, t],
  );

  const doneCount = items.filter((item) => item.done).length;
  const allDone = doneCount === items.length;

  if (dismissed || allDone) return null;

  const pct = Math.round((doneCount / items.length) * 100);

  function handleDismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
    setDismissed(true);
  }

  return (
    <section className="rounded-2xl border border-black/8 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">{t("mallDash.setup.title")}</h2>
          <p className="mt-1 text-xs text-graphite">
            {t("mallDash.setup.progress").replace("{done}", String(doneCount)).replace("{total}", String(items.length))}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="text-xs font-semibold text-graphite hover:text-ink"
        >
          {t("mallDash.setup.dismiss")}
        </button>
      </div>

      <div className="mb-4 h-2 overflow-hidden rounded-full bg-black/5">
        <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>

      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition hover:bg-black/[0.02]",
                item.done ? "border-emerald-200 bg-emerald-50/50" : "border-black/8",
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold",
                  item.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-black/15 text-transparent",
                )}
                aria-hidden
              >
                ✓
              </span>
              <span className={item.done ? "text-graphite line-through" : "font-medium text-ink"}>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
