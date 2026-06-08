"use client";

import React from "react";

function hexToRgb(hex) {
  if (!hex || typeof hex !== "string") return null;
  // Clean hex
  const cleanHex = hex.replace("#", "").trim();
  if (cleanHex.length !== 6 && cleanHex.length !== 3) return null;
  
  let h = cleanHex;
  if (cleanHex.length === 3) {
    h = cleanHex[0] + cleanHex[0] + cleanHex[1] + cleanHex[1] + cleanHex[2] + cleanHex[2];
  }
  
  const R = parseInt(h.substring(0, 2), 16);
  const G = parseInt(h.substring(2, 4), 16);
  const B = parseInt(h.substring(4, 6), 16);
  
  return `${R}, ${G}, ${B}`;
}

function adjustColorBrightness(hex, percent) {
  if (!hex || typeof hex !== "string") return hex;
  const cleanHex = hex.replace("#", "").trim();
  if (cleanHex.length !== 6 && cleanHex.length !== 3) return hex;
  
  let h = cleanHex;
  if (cleanHex.length === 3) {
    h = cleanHex[0] + cleanHex[0] + cleanHex[1] + cleanHex[1] + cleanHex[2] + cleanHex[2];
  }
  
  let R = parseInt(h.substring(0, 2), 16);
  let G = parseInt(h.substring(2, 4), 16);
  let B = parseInt(h.substring(4, 6), 16);

  R = parseInt((R * (100 + percent)) / 100);
  G = parseInt((G * (100 + percent)) / 100);
  B = parseInt((B * (100 + percent)) / 100);

  R = R < 255 ? R : 255;
  G = G < 255 ? G : 255;
  B = B < 255 ? B : 255;

  R = R > 0 ? R : 0;
  G = G > 0 ? G : 0;
  B = B > 0 ? B : 0;

  const rHex = R.toString(16).padStart(2, "0");
  const gHex = G.toString(16).padStart(2, "0");
  const bHex = B.toString(16).padStart(2, "0");

  return `#${rHex}${gHex}${bHex}`;
}

export default function MallThemeStyles({ color }) {
  if (!color || typeof color !== "string") {
    return null;
  }

  let activeColor = color.trim();
  if (!activeColor.startsWith("#")) {
    activeColor = "#" + activeColor;
  }

  const hexPattern = /^#([0-9A-F]{3}|[0-9A-F]{6})$/i;
  if (!hexPattern.test(activeColor)) {
    return null;
  }

  const rgb = hexToRgb(activeColor);
  if (!rgb) return null;

  const hoverColor = adjustColorBrightness(activeColor, -12); // Make slightly darker for hover

  return (
    <style dangerouslySetInnerHTML={{
      __html: `
        :root {
          --brand-red: ${activeColor} !important;
          --mall-color: ${activeColor} !important;
          --mall-color-hover: ${hoverColor} !important;
          --mall-color-alpha5: rgba(${rgb}, 0.05) !important;
          --mall-color-alpha10: rgba(${rgb}, 0.1) !important;
          --mall-color-alpha25: rgba(${rgb}, 0.25) !important;
        }

        /* Override backgrounds */
        .bg-\\[\\#00A082\\],
        [class*="bg-[#00A082]"] {
          background-color: var(--mall-color) !important;
        }
        .bg-\\[\\#00A082\\]\\/5 {
          background-color: var(--mall-color-alpha5) !important;
        }
        .bg-\\[\\#00A082\\]\\/10 {
          background-color: var(--mall-color-alpha10) !important;
        }
        .hover\\:bg-\\[\\#008c72\\]:hover {
          background-color: var(--mall-color-hover) !important;
        }

        /* Override texts */
        .text-\\[\\#00A082\\],
        [class*="text-[#00A082]"] {
          color: var(--mall-color) !important;
        }
        .text-\\[\\#00A082\\]\\/10 {
          color: var(--mall-color-alpha10) !important;
        }
        .hover\\:text-\\[\\#00A082\\]:hover {
          color: var(--mall-color) !important;
        }
        .group\\:hover\\:text-\\[\\#00A082\\]:hover {
          color: var(--mall-color) !important;
        }
        .group:hover .group-hover\\:text-\\[\\#00A082\\] {
          color: var(--mall-color) !important;
        }

        /* Override borders */
        .border-\\[\\#00A082\\],
        [class*="border-[#00A082]"] {
          border-color: var(--mall-color) !important;
        }
        .focus\\:border-\\[\\#00A082\\]:focus {
          border-color: var(--mall-color) !important;
        }
        .focus\\:ring-\\[\\#00A082\\]:focus {
          border-color: var(--mall-color) !important;
          --tw-ring-color: var(--mall-color) !important;
        }

        /* Override shadows */
        .shadow-\\[0_0_12px_rgba\\(0\\,160\\,130\\,0\\.25\\)\\] {
          --tw-shadow: 0 0 12px var(--mall-color-alpha25) !important;
          box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow) !important;
        }
      `
    }} />
  );
}
