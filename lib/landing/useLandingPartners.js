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
 */

/**
 * @returns {{ partners: LandingPartner[]; loading: boolean }}
 */
export function useLandingPartners() {
  const [partners, setPartners] = useState(/** @type {LandingPartner[]} */ ([]));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const slugs = getLandingPartnerSlugs();

    if (!slugs.length) {
      setPartners([]);
      setLoading(false);
      return;
    }

    (async () => {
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

      if (!cancelled) {
        setPartners(results.filter(Boolean));
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { partners, loading };
}
