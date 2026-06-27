import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl, toStoredAssetRef } from "./assetUrl";

/**
 * Upload a menu-scoped image (logo, cover, category, or item).
 * API returns stored path in `url` or `path`.
 */
/**
 * Normalize upload API payload to a portable stored reference.
 */
export function storedRefFromUploadResponse(data) {
  return toStoredAssetRef(data?.path ?? data?.key ?? data?.url);
}

export async function uploadMenuImage(menuId, kind, file) {
  const form = new FormData();
  form.set("kind", kind);
  form.set("file", file);
  const json = await menuApi.uploadMenuAsset(menuId, form);
  const storedRef = storedRefFromUploadResponse(json?.data);
  return {
    storedRef,
    url: resolveAssetUrl(storedRef),
  };
}
