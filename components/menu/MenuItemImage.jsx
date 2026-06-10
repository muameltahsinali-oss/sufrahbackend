"use client";

import { useMemo, useState } from "react";
import { resolveAssetUrl } from "../../lib/api/assetUrl";
import {
  resolveMenuItemImage,
  resolveStaticPlaceholderImage,
} from "../../lib/ai/placeholderImages.shared";
import { cn } from "../ui/cn";

export default function MenuItemImage({
  item,
  categoryName = "",
  alt = "",
  className = "",
  fallbackClassName = "",
  fallbackText,
}) {
  const src = useMemo(() => {
    const resolved = resolveAssetUrl(item?.image || item?.imageUrl);
    return resolveMenuItemImage({ ...item, image: resolved }, categoryName);
  }, [item, categoryName]);

  const [failed, setFailed] = useState(false);
  const fallbackSrc = useMemo(
    () => resolveStaticPlaceholderImage(item?.name, categoryName),
    [item?.name, categoryName],
  );
  const activeSrc = failed ? fallbackSrc : src;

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
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
