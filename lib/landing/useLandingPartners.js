"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl } from "../api/assetUrl";

/**
 * @typedef {Object} LandingPartner
 * @property {string} id
 * @property {string} slug
 * @property {string} name
 * @property {string | null} logoUrl
 * @property {number} [visits]
 */

/**
 * @param {unknown} row
 * @returns {LandingPartner | null}
 */
function mapShowcaseRow(row) {
  if (!row || typeof row !== "object") return null;
  const slug = String(row.slug || "").trim();
  if (!slug) return null;
  const logoRaw = row.logo_url || row.logoUrl || null;
  return {
    id: slug,
    slug,
    name: String(row.name || slug),
    logoUrl: logoRaw ? resolveAssetUrl(logoRaw) : null,
    visits: typeof row.visits === "number" ? row.visits : Number(row.visits) || 0,
  };
}

async function fetchShowcasePartners(limit = 6) {
  const json = await menuApi.getShowcaseMenus(limit);
  const rows = Array.isArray(json?.data) ? json.data : [];
  return rows.map(mapShowcaseRow).filter(Boolean);
}

/**
 * @returns {{ partners: LandingPartner[]; loading: boolean }}
 */
export function useLandingPartners() {
  const [partners, setPartners] = useState(/** @type {LandingPartner[]} */ ([]));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const list = await fetchShowcasePartners(6);
        if (!cancelled) setPartners(list);
      } catch {
        if (!cancelled) setPartners([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { partners, loading };
}
