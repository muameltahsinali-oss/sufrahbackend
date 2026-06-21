"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import {
  buildActiveGuestStatuses,
  formatGuestNotificationTime,
  GUEST_NOTIFICATION_BG_CLASS,
  GUEST_NOTIFICATION_EMOJI,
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
  const [unreadNotifications, setUnreadNotifications] = useState(false);

  const dynamicNotifications = useMemo(() => {
    if (isBuilder || !lastOrderId || !tracker?.status) return [];

    const activeStatuses = buildActiveGuestStatuses(tracker.status);
    return activeStatuses.map((status) => {
      const toastKey = status === "delivering" ? "out_for_delivery" : status;
      const entry = {
        id: status,
        title: t(`order.status.${status}`),
        message: t(`order.toast.${toastKey}`),
        emoji: GUEST_NOTIFICATION_EMOJI[status] || "🔔",
        time: formatGuestNotificationTime(lastOrderPlacedAt, status),
      };
      if (includeBgClass) {
        entry.bgClass = GUEST_NOTIFICATION_BG_CLASS[status] || "bg-yellow-400/10 text-yellow-500";
      }
      return entry;
    });
  }, [tracker?.status, lastOrderId, lastOrderPlacedAt, isBuilder, includeBgClass, t]);

  useEffect(() => {
    if (isBuilder || !tracker?.status || !menuId) return;
    try {
      const lastViewed = window.localStorage.getItem(`${storageKeyPrefix}:${menuId}`);
      setUnreadNotifications(lastViewed !== tracker.status);
    } catch {
      setUnreadNotifications(Boolean(tracker.status));
    }
  }, [tracker?.status, menuId, isBuilder, storageKeyPrefix]);

  const markNotificationsRead = useCallback(() => {
    if (!menuId || !tracker?.status) return;
    try {
      window.localStorage.setItem(`${storageKeyPrefix}:${menuId}`, tracker.status);
    } catch {
      /* ignore */
    }
    setUnreadNotifications(false);
  }, [menuId, tracker?.status, storageKeyPrefix]);

  return {
    dynamicNotifications,
    unreadNotifications,
    markNotificationsRead,
  };
}
