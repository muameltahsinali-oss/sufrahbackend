"use client";

import { useCallback, useMemo, useState } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import {
  buildActiveGuestStatuses,
  buildGuestNotificationsFromHistory,
  formatGuestNotificationTime,
  GUEST_NOTIFICATION_BG_CLASS,
  GUEST_NOTIFICATION_EMOJI,
  mapBackendToGuestStatus,
} from "../../lib/orders/guestStatus";

/**
 * Shared guest notification list + unread badge for menu templates.
 */
export function useGuestOrderNotifications({
  menuId,
  tracker,
  lastOrderId,
  lastOrderPlacedAt,
  isBuilder,
  storageKeyPrefix = "safrah:last_viewed_status",
  includeBgClass = false,
}) {
  const { t } = useI18n();
  const [dismissedStatus, setDismissedStatus] = useState(null);

  const dynamicNotifications = useMemo(() => {
    if (isBuilder || !lastOrderId || !tracker?.status) return [];

    const fromHistory = buildGuestNotificationsFromHistory({
      statusHistory: tracker?.statusHistory,
      placedAt: lastOrderPlacedAt,
      t,
    });
    if (fromHistory) {
      return fromHistory.map((entry) =>
        includeBgClass
          ? {
              ...entry,
              bgClass: GUEST_NOTIFICATION_BG_CLASS[entry.guestStatus] || "bg-yellow-400/10 text-yellow-500",
            }
          : entry,
      );
    }

    const guestStatus = mapBackendToGuestStatus(tracker.rawStatus || tracker.status, tracker.status);
    const activeStatuses =
      guestStatus === "payment_pending"
        ? ["payment_pending", "sent"]
        : buildActiveGuestStatuses(guestStatus);

    return activeStatuses.map((status) => {
      const toastKey = status === "delivering" ? "out_for_delivery" : status;
      const entry = {
        id: status,
        title: t(`order.status.${status}`),
        message: t(`order.toast.${toastKey}`),
        emoji: GUEST_NOTIFICATION_EMOJI[status] || "🔔",
        time: formatGuestNotificationTime(lastOrderPlacedAt, status, tracker?.updatedAt),
      };
      if (includeBgClass) {
        entry.bgClass = GUEST_NOTIFICATION_BG_CLASS[status] || "bg-yellow-400/10 text-yellow-500";
      }
      return entry;
    });
  }, [tracker, lastOrderId, lastOrderPlacedAt, isBuilder, includeBgClass, t]);

  const unreadNotifications = useMemo(() => {
    if (isBuilder || !tracker?.status || !menuId) return false;
    const viewedKey = tracker.rawStatus || tracker.status;
    if (dismissedStatus === viewedKey) return false;
    if (typeof window === "undefined") return Boolean(tracker.status);
    try {
      const lastViewed = window.localStorage.getItem(`${storageKeyPrefix}:${menuId}`);
      return lastViewed !== viewedKey;
    } catch {
      return Boolean(tracker.status);
    }
  }, [tracker, menuId, isBuilder, storageKeyPrefix, dismissedStatus]);

  const markNotificationsRead = useCallback(() => {
    if (!menuId || !tracker?.status) return;
    const viewedKey = tracker.rawStatus || tracker.status;
    try {
      window.localStorage.setItem(`${storageKeyPrefix}:${menuId}`, viewedKey);
    } catch {
      /* ignore */
    }
    setDismissedStatus(viewedKey);
  }, [menuId, tracker, storageKeyPrefix]);

  return {
    dynamicNotifications,
    unreadNotifications,
    markNotificationsRead,
  };
}
