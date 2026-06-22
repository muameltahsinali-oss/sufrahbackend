import { useState, useMemo, useEffect, useRef } from "react";
import { logMallEvent } from "./mallExperienceUtils";

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function useMallDiscovery(mall) {
  const menus = useMemo(() => mall?.menus || [], [mall?.menus]);
  const trendingProducts = useMemo(() => mall?.trending_products || [], [mall?.trending_products]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [userCoords, setUserCoords] = useState(null);
  const searchLogRef = useRef(null);

  const mallCenter = useMemo(() => {
    const settings = mall?.settings || {};
    const lat = parseFloat(settings.geo_lat ?? settings.latitude);
    const lng = parseFloat(settings.geo_lng ?? settings.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { lat, lng };
  }, [mall?.settings]);

  useEffect(() => {
    if (!mallCenter || typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { timeout: 8000, maximumAge: 300000 }
    );
  }, [mallCenter]);

  const matchingMenuIdsFromDishes = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase().trim();
    const ids = new Set();
    for (const item of trendingProducts) {
      const name = String(item?.name || "").toLowerCase();
      if (!name.includes(q)) continue;
      const menuId = item?.category?.menu?.id ?? item?.category?.menu_id;
      if (menuId) ids.add(String(menuId));
    }
    return ids;
  }, [searchQuery, trendingProducts]);

  const filteredMenus = useMemo(() => {
    let result = [...menus];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((menu) => {
        const nameMatch = menu.name?.toLowerCase().includes(q);
        const dishMatch = matchingMenuIdsFromDishes?.has(String(menu.id));
        return nameMatch || dishMatch;
      });
    }
    if (openNowOnly) {
      result = result.filter((menu) => {
        if (menu?.is_currently_open) return true;
        const status = menu?.operating_status?.status || menu?.operating_status;
        return status === "open_now";
      });
    }
    if (selectedCategory !== "all") {
      result = result.filter((menu) => {
        const menuCats = menu.categories || [];
        return menuCats.some(
          (c) =>
            String(c.id) === String(selectedCategory) ||
            String(c.slug) === String(selectedCategory) ||
            c.name === selectedCategory
        );
      });
    }
    if (userCoords && mallCenter) {
      result.sort((a, b) => {
        const distA =
          a.geo_lat && a.geo_lng
            ? haversineKm(userCoords.lat, userCoords.lng, parseFloat(a.geo_lat), parseFloat(a.geo_lng))
            : haversineKm(userCoords.lat, userCoords.lng, mallCenter.lat, mallCenter.lng);
        const distB =
          b.geo_lat && b.geo_lng
            ? haversineKm(userCoords.lat, userCoords.lng, parseFloat(b.geo_lat), parseFloat(b.geo_lng))
            : haversineKm(userCoords.lat, userCoords.lng, mallCenter.lat, mallCenter.lng);
        return distA - distB;
      });
    }
    return result;
  }, [menus, searchQuery, selectedCategory, openNowOnly, matchingMenuIdsFromDishes, userCoords, mallCenter]);

  useEffect(() => {
    if (!mall?.slug || !searchQuery.trim()) return;
    if (searchLogRef.current) clearTimeout(searchLogRef.current);
    searchLogRef.current = setTimeout(() => {
      logMallEvent(mall.slug, "mall_search", {
        query: searchQuery.trim(),
        results_count: filteredMenus.length,
      });
    }, 600);
    return () => {
      if (searchLogRef.current) clearTimeout(searchLogRef.current);
    };
  }, [searchQuery, mall?.slug, filteredMenus.length]);

  return {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    openNowOnly,
    setOpenNowOnly,
    filteredMenus,
    geoSortActive: Boolean(userCoords && mallCenter),
  };
}
