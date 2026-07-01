"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl } from "../api/assetUrl";
import { SHOWCASE_MENUS } from "./showcaseMenus";

/**
 * @typedef {Object} ShowcasePartner
 * @property {string} id
 * @property {string} slug
 * @property {string} name
 * @property {string | null} logoUrl
 */

/**
 * @param {import("./showcaseMenus").ShowcaseMenuEntry} entry
 * @param {unknown} json
 * @returns {ShowcasePartner | null}
 */
function mapHydratedPartner(entry, json) {
  const data = json?.data;
  if (!data || typeof data !== "object") return null;

  const name = String(data.name || entry.label?.ar || entry.label?.en || entry.slug).trim();
  const logoRaw = data.settings?.logo || data.logo || entry.logoUrl || null;

  return {
    id: entry.id,
    slug: entry.slug,
    name,
    logoUrl: logoRaw ? resolveAssetUrl(logoRaw) : entry.logoUrl ? resolveAssetUrl(entry.logoUrl) : null,
  };
}

async function hydrateShowcaseEntry(entry) {
  try {
    const json = await menuApi.getPublishedMenuBySlug(entry.slug);
    return mapHydratedPartner(entry, json);
  } catch {
    return null;
  }
}

/**
 * Curated showcase partners — manual order from showcaseMenus.js, hydrated from public menu API.
 * @returns {{ partners: ShowcasePartner[]; loading: boolean }}
 */
export function useShowcasePartners() {
  const [partners, setPartners] = useState(/** @type {ShowcasePartner[]} */ ([]));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const entries = SHOWCASE_MENUS.filter((entry) => String(entry.slug || "").trim());

    if (!entries.length) {
      setPartners([]);
      setLoading(false);
      return undefined;
    }

    (async () => {
      const hydrated = await Promise.all(entries.map((entry) => hydrateShowcaseEntry(entry)));
      if (!cancelled) {
        setPartners(hydrated.filter(Boolean));
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { partners, loading };
}
