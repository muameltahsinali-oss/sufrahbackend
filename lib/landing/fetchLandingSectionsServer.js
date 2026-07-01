import { buildApiUrl } from "../api/config";
import {
  DEFAULT_LANDING_SECTION_VISIBILITY,
  normalizeLandingSectionVisibility,
} from "./landingSections";

/**
 * Server-side fetch for landing section visibility (home page).
 * @returns {Promise<Record<string, boolean>>}
 */
export async function fetchLandingSectionsServer() {
  try {
    const res = await fetch(buildApiUrl("/public/landing/sections"), {
      next: { revalidate: 30 },
    });
    if (!res.ok) return { ...DEFAULT_LANDING_SECTION_VISIBILITY };
    const json = await res.json();
    return normalizeLandingSectionVisibility(json?.data?.visibility);
  } catch {
    return { ...DEFAULT_LANDING_SECTION_VISIBILITY };
  }
}
