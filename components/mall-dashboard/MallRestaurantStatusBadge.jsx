"use client";

import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

const STATUS_STYLES = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  suspended: "bg-rose-50 text-rose-700 border-rose-200",
  removed: "bg-black/5 text-graphite border-black/10",
};

const STATUS_KEYS = {
  active: "mallDash.restaurants.status.active",
  pending: "mallDash.restaurants.status.pending",
  suspended: "mallDash.restaurants.status.suspended",
  removed: "mallDash.restaurants.status.removed",
};

/**
 * @param {{ status: string, className?: string }} props
 */
export default function MallRestaurantStatusBadge({ status, className }) {
  const { t } = useI18n();
  const key = STATUS_KEYS[status] || STATUS_KEYS.pending;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        STATUS_STYLES[status] || STATUS_STYLES.pending,
        className,
      )}
    >
      {t(key)}
    </span>
  );
}
