"use client";

import { useEffect } from "react";
import { Modal } from "../../../components/ui/Modal";
import { cn } from "../../../components/ui/cn";
import { useI18n } from "../../../lib/i18n/useI18n";
import { useOrderTracker } from "../../../components/menu/useOrderTracker";
import { mapBackendToGuestStatus } from "../../../lib/orders/guestStatus";

const STEPS = [
  { key: "sent", icon: "send" },
  { key: "payment_pending", icon: "payment" },
  { key: "accepted", icon: "check" },
  { key: "preparing", icon: "fire" },
  { key: "ready", icon: "bag" },
  { key: "delivering", icon: "truck" },
  { key: "done", icon: "smile" },
];

function StepIcon({ name, className }) {
  const cls = cn("h-5 w-5", className);
  if (name === "send")
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 2 11 13" />
        <path d="M22 2 15 22l-4-9-9-4Z" />
      </svg>
    );
  if (name === "check")
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    );
  if (name === "payment")
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
      </svg>
    );
  if (name === "fire")
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8.5 14.5A2.5 2.5 0 1 0 13 12c0-1.5-.5-2.5-1.5-3.5C13 5 11.5 2 9 2c0 4-3 5-3 9a6 6 0 0 0 12 0c0-2-1-4-3-5" />
      </svg>
    );
  if (name === "bag")
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    );
  if (name === "truck")
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 17h4" />
        <path d="M3 17h2" />
        <path d="M19 17h2" />
        <path d="M5 17H3V6h11v11" />
        <path d="M16 17h3l2-4V9h-5v8" />
        <circle cx="7.5" cy="17.5" r="1.5" />
        <circle cx="17.5" cy="17.5" r="1.5" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2" />
      <line x1="9" y1="9" x2="9.01" y2="9" />
      <line x1="15" y1="9" x2="15.01" y2="9" />
    </svg>
  );
}

/**
 * Shared modal for guest order tracking. Pass an existing `tracker` from the
 * parent shell to avoid duplicate subscriptions.
 */
export default function OrderStatusSheet({ open, onClose, menu, runtime, tracker: trackerProp }) {
  const { t } = useI18n();
  const internalTracker = useOrderTracker({
    menuId: menu?.id,
    orderId: runtime?.lastOrderId,
    initialStatus: runtime?.lastOrderStatus,
    setOrderStatus: runtime?.setLastOrderStatus,
    sheetOpen: Boolean(runtime?.lastOrderId),
  });
  const tracker = trackerProp || internalTracker;

  useEffect(() => {
    if (open && tracker?.refresh) tracker.refresh();
  }, [open, tracker]);

  if (!open) return null;

  const orderId = runtime?.lastOrderId || null;
  const guestStatus = mapBackendToGuestStatus(tracker?.rawStatus || tracker?.status || runtime?.lastOrderStatus, null);
  const isCancelled = guestStatus === "cancelled";
  const visibleSteps =
    guestStatus === "payment_pending" || tracker?.rawStatus === "payment_pending"
      ? STEPS
      : STEPS.filter((step) => step.key !== "payment_pending");
  const activeIdx = isCancelled
    ? -1
    : Math.max(0, visibleSteps.findIndex((step) => step.key === guestStatus));
  const lastUpdatedLabel = tracker?.updatedAt
    ? new Date(tracker.updatedAt).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
    : tracker?.lastCheckedAt
      ? new Date(tracker.lastCheckedAt).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
      : null;

  return (
    <Modal open={open} onClose={onClose} title={t("notifications.title")} description={t("notifications.subtitle")}>
      {!orderId ? (
        <div className="space-y-3 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-zinc-100 text-zinc-400">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5" />
              <path d="M9.5 19a2.5 2.5 0 0 0 5 0" />
            </svg>
          </div>
          <div className="text-sm font-semibold text-zinc-900">{t("notifications.empty")}</div>
          <p className="text-xs text-zinc-500">{t("notifications.emptyHint")}</p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                {t("notifications.orderId")}
              </div>
              <div className="text-sm font-bold text-zinc-900">#{orderId}</div>
            </div>
            <button
              type="button"
              onClick={() => tracker?.refresh?.()}
              className="inline-flex h-9 items-center justify-center rounded-full border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
            >
              {tracker?.loading ? t("notifications.refreshing") : t("notifications.refresh")}
            </button>
          </div>

          {lastUpdatedLabel ? (
            <p className="text-[11px] font-medium text-zinc-500">
              {t("notifications.lastUpdated")}: {lastUpdatedLabel}
            </p>
          ) : null}

          {isCancelled ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {t("order.toast.cancelled")}
            </div>
          ) : (
            <ol className="relative space-y-4">
              {visibleSteps.map((step, idx) => {
                const reached = idx <= activeIdx;
                const isCurrent = idx === activeIdx;
                const toastKey = step.key === "delivering" ? "out_for_delivery" : step.key;
                return (
                  <li key={step.key} className="flex items-start gap-3">
                    <div
                      className={cn(
                        "mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full transition",
                        reached
                          ? "bg-zinc-900 text-white"
                          : "bg-zinc-100 text-zinc-400 ring-1 ring-zinc-200",
                        isCurrent ? "ring-4 ring-zinc-900/10" : "",
                      )}
                    >
                      <StepIcon name={step.icon} />
                    </div>
                    <div className="min-w-0 flex-1 pt-1">
                      <div
                        className={cn(
                          "text-sm font-semibold transition",
                          reached ? "text-zinc-900" : "text-zinc-400",
                        )}
                      >
                        {t(`order.status.${step.key}`)}
                      </div>
                      {isCurrent ? (
                        <div className="mt-0.5 text-xs text-zinc-500">{t(`order.toast.${toastKey}`)}</div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          {tracker?.error ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
              <span dir="ltr" className="inline-block text-start">
                {tracker.error}
              </span>
            </div>
          ) : null}

          {!isCancelled && guestStatus === "done" ? (
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  runtime?.clearLastOrder?.();
                  onClose?.();
                }}
                className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
              >
                {t("notifications.clear")}
              </button>
            </div>
          ) : null}
        </div>
      )}
    </Modal>
  );
}
