"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl } from "../api/assetUrl";
import { useI18n } from "../i18n/useI18n";

/**
 * @typedef {Object} ShowcasePartner
 * @property {string} id
 * @property {string} slug
 * @property {string} name
 * @property {string | null} logoUrl
 */

/**
 * @param {unknown} row
 * @param {boolean} isAr
 * @returns {ShowcasePartner | null}
 */
function mapCuratedRow(row, isAr) {
  if (!row || typeof row !== "object") return null;
  const slug = String(row.slug || "").trim();
  if (!slug) return null;

  const label = row.label && typeof row.label === "object" ? row.label : {};
  const localizedLabel = isAr ? label.ar : label.en;
  const name = String(localizedLabel || row.name || slug).trim();
  const logoRaw = row.logo_url || row.logoUrl || null;

  return {
    id: String(row.id || slug),
    slug,
    name,
    logoUrl: logoRaw ? resolveAssetUrl(logoRaw) : null,
  };
}

/**
 * Curated showcase partners — configured in platform admin dashboard.
 * @returns {{ partners: ShowcasePartner[]; loading: boolean }}
 */
export function useShowcasePartners() {
  const { isAr } = useI18n();
  const [partners, setPartners] = useState(/** @type {ShowcasePartner[]} */ ([]));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const json = await menuApi.getCuratedShowcaseMenus(6);
        const rows = Array.isArray(json?.data) ? json.data : [];
        if (!cancelled) {
          setPartners(rows.map((row) => mapCuratedRow(row, isAr)).filter(Boolean));
        }
      } catch {
        if (!cancelled) setPartners([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAr]);

  return { partners, loading };
}
