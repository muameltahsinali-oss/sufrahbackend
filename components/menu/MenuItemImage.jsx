"use client";

import { useMemo, useState } from "react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import {
  isSmartPlaceholderImagesEnabled,
  resolveMenuItemImage,
  resolveStaticPlaceholderImage,
} from "../../lib/ai/placeholderImages.shared";
import { cn } from "../ui/cn";

export default function MenuItemImage({
  item,
  categoryName = "",
  logoUrl = "",
  alt = "",
  className = "",
  fallbackClassName = "",
  fallbackText,
}) {
  const resolvedLogoUrl = useMemo(() => resolveAssetUrl(logoUrl) || logoUrl, [logoUrl]);

  const src = useMemo(() => {
    const resolved = resolveAssetUrl(item?.image || item?.imageUrl);
    return resolveMenuItemImage(
      { ...item, image: resolved },
      categoryName,
      { logoUrl: resolvedLogoUrl },
    );
  }, [item, categoryName, resolvedLogoUrl]);

  const [failed, setFailed] = useState(false);
  const fallbackSrc = useMemo(() => {
    if (!isSmartPlaceholderImagesEnabled()) {
      return resolvedLogoUrl;
    }
    return resolveStaticPlaceholderImage(item?.name, categoryName);
  }, [item?.name, categoryName, resolvedLogoUrl]);
  const activeSrc = failed ? fallbackSrc : src;
  const isLogoFallback = Boolean(
    resolvedLogoUrl && activeSrc && activeSrc === resolvedLogoUrl,
  );

  if (!activeSrc) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-gray-100 text-center text-xs font-semibold text-gray-400",
          fallbackClassName,
          className,
        )}
      >
        {fallbackText || item?.name || ""}
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt || item?.name || ""}
      className={cn(className, isLogoFallback ? "object-contain p-2" : null)}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
