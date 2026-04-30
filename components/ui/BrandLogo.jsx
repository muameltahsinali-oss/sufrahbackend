"use client";

import Image from "next/image";

const logoMap = {
  ar: {
    light: "/logos/arabic-red.png",
    dark: "/logos/arabic-white.png",
  },
  en: {
    light: "/logos/english-red.png",
    dark: "/logos/english-white.png",
  },
};

export function BrandLogo({ isAr = false, onDark = false, className = "", priority = false }) {
  const langKey = isAr ? "ar" : "en";
  const toneKey = onDark ? "dark" : "light";
  const src = logoMap[langKey][toneKey];
  const alt = isAr ? "شعار طاولة" : "Tawlah logo";

  return (
    <Image
      src={src}
      alt={alt}
      width={132}
      height={38}
      priority={priority}
      className={`h-auto w-auto max-h-9 object-contain ${className}`.trim()}
    />
  );
}

