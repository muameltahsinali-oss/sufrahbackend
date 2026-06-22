"use client";

/**
 * Shown to mall guests when the owner's subscription expired but public grace is active.
 */
export default function MallPublicGraceBanner({ graceEndsAt, isAr = true }) {
  if (!graceEndsAt) return null;

  const ends = new Date(graceEndsAt);
  const dateLabel = Number.isNaN(ends.getTime())
    ? ""
    : ends.toLocaleDateString(isAr ? "ar-IQ" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });

  return (
    <div
      className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs font-medium text-amber-950"
      dir={isAr ? "rtl" : "ltr"}
      role="status"
    >
      {isAr
        ? `صفحة المول متاحة مؤقتاً حتى ${dateLabel || "انتهاء فترة السماح"}.`
        : `This mall page is temporarily available until ${dateLabel || "the grace period ends"}.`}
    </div>
  );
}
