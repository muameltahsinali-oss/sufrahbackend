"use client";

import { useCallback, useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import {
  DEFAULT_LANDING_SECTION_VISIBILITY,
  isLandingSectionVisible,
  normalizeLandingSectionVisibility,
} from "./landingSections";

/**
 * @returns {{ visibility: Record<string, boolean>, loading: boolean, isVisible: (key: string) => boolean }}
 */
export function useLandingSections() {
  const [visibility, setVisibility] = useState(DEFAULT_LANDING_SECTION_VISIBILITY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    menuApi
      .getLandingSectionsVisibility()
      .then((res) => {
        if (cancelled) return;
        const raw = res?.data?.visibility ?? res?.visibility;
        setVisibility(normalizeLandingSectionVisibility(raw));
      })
      .catch(() => {
        if (!cancelled) setVisibility(DEFAULT_LANDING_SECTION_VISIBILITY);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const isVisible = useCallback((key) => isLandingSectionVisible(visibility, key), [visibility]);

  return { visibility, loading, isVisible };
}
