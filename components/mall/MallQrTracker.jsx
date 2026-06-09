"use client";

import { useEffect } from "react";
import { logMallEvent } from "./mallExperienceUtils";

export default function MallQrTracker({ mallSlug, entrySource = null }) {
  useEffect(() => {
    if (!mallSlug || entrySource !== "qr") return;
    const key = `safrah_qr_scanned_${mallSlug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    logMallEvent(mallSlug, "mall_view", { source: "qr" });
  }, [mallSlug, entrySource]);

  return null;
}
