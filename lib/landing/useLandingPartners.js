"use client";

import { useEffect, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl } from "../api/assetUrl";
import { getLandingPartnerSlugs, getPartnerSeed } from "./landingPartners";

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

async function fetchFromShowcaseApi(limit = 6) {
  const json = await menuApi.getShowcaseMenus(limit);
  const rows = Array.isArray(json?.data) ? json.data : [];
  return rows.map(mapShowcaseRow).filter(Boolean);
}

async function fetchFromManualSlugs(slugs) {
  const results = await Promise.all(
    slugs.map(async (slug) => {
      const seed = getPartnerSeed(slug);
      try {
        const json = await menuApi.getPublishedMenuBySlug(slug);
        const menu = json?.data;
        if (!menu) return null;

        const settings = menu.settings || {};
        const logoRaw = settings.logo || settings.logo_url || menu.logo || seed?.logoUrl;
        const logoUrl = logoRaw ? resolveAssetUrl(logoRaw) : seed?.logoUrl || null;

        return {
          id: slug,
          slug,
          name: String(menu.name || seed?.name || seed?.nameAr || seed?.nameEn || slug),
          logoUrl,
        };
      } catch {
        if (!seed?.slug) return null;
        return {
          id: slug,
          slug,
          name: String(seed.name || seed.nameAr || seed.nameEn || slug),
          logoUrl: seed.logoUrl || null,
        };
      }
    }),
  );
  return results.filter(Boolean);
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
        const manualSlugs = getLandingPartnerSlugs();
        let list = [];

        if (manualSlugs.length) {
          list = await fetchFromManualSlugs(manualSlugs);
        } else {
          list = await fetchFromShowcaseApi(6);
        }

        if (!cancelled) {
          setPartners(list);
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
  }, []);

  return { partners, loading };
}
