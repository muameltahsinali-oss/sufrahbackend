"use client";

import { useEffect, useMemo, useState } from "react";
import { resolveAssetUrlCandidates } from "../../lib/api/assetUrl";
import { cn } from "./cn";

export default function AssetImage({ storedRef, alt = "", className, fallback = null }) {
  const candidates = useMemo(() => resolveAssetUrlCandidates(storedRef), [storedRef]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [storedRef]);

  const src = candidates[index] || "";

  if (!src) {
    return fallback;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={cn(className)}
      onError={() => {
        setIndex((current) => (current + 1 < candidates.length ? current + 1 : current));
      }}
    />
  );
}
