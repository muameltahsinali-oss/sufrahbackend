"use client";

import { useEffect, useMemo, useState } from "react";
import { resolveAssetUrlCandidates } from "../../lib/api/assetUrl";
import { cn } from "./cn";

export default function AssetImage({ storedRef, alt = "", className, fallback = null }) {
  const candidates = useMemo(() => resolveAssetUrlCandidates(storedRef), [storedRef]);
  const [index, setIndex] = useState(0);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    setIndex(0);
    setExhausted(false);
  }, [storedRef]);

  const src = candidates[index] || "";

  if (!src || exhausted) {
    return fallback;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={cn(className)}
      loading="lazy"
      onError={() => {
        setIndex((current) => {
          if (current + 1 < candidates.length) return current + 1;
          setExhausted(true);
          return current;
        });
      }}
    />
  );
}
