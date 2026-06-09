import { useEffect } from "react";

export function useMallAnnouncementsPush(mallSlug, announcements = []) {
  useEffect(() => {
    if (!mallSlug || !announcements.length || typeof window === "undefined") return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    const latest = announcements[0];
    if (!latest?.id) return;

    const key = `safrah_mall_ann_seen_${mallSlug}`;
    const seenId = localStorage.getItem(key);
    if (seenId === String(latest.id)) return;

    try {
      new Notification(latest.title || "إعلان من المول", {
        body: latest.body || "",
        tag: `mall-ann-${latest.id}`,
      });
      localStorage.setItem(key, String(latest.id));
    } catch {
      // ignore notification errors
    }
  }, [mallSlug, announcements]);
}

export async function requestMallNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  return Notification.requestPermission();
}
