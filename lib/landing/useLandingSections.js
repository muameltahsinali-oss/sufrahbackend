"use client";

import { useCallback, useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import {
  DEFAULT_LANDING_SECTION_VISIBILITY,
  isLandingSectionVisible,
  normalizeLandingSectionVisibility,
} from "./landingSections";

/**
 * @param {Record<string, boolean> | null | undefined} [initialVisibility]
 * @returns {{ visibility: Record<string, boolean>, ready: boolean, isVisible: (key: string) => boolean }}
 */
export function useLandingSections(initialVisibility = null) {
  const hasInitial = initialVisibility != null;
  const [visibility, setVisibility] = useState(() =>
    hasInitial
      ? normalizeLandingSectionVisibility(initialVisibility)
      : DEFAULT_LANDING_SECTION_VISIBILITY,
  );
  const [ready, setReady] = useState(hasInitial);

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
        if (!cancelled && !hasInitial) {
          setVisibility(DEFAULT_LANDING_SECTION_VISIBILITY);
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [hasInitial]);

  const isVisible = useCallback((key) => isLandingSectionVisible(visibility, key), [visibility]);

  return { visibility, ready, isVisible };
}
