import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl, toStoredAssetRef } from "./assetUrl";

/**
 * Upload a menu-scoped image (logo, cover, category, or item).
 * API returns stored path in `url` or `path`.
 */
export async function uploadMenuImage(menuId, kind, file) {
  const form = new FormData();
  form.set("kind", kind);
  form.set("file", file);
  const json = await menuApi.uploadMenuAsset(menuId, form);
  const storedRef = toStoredAssetRef(json?.data?.url ?? json?.data?.path);
  return {
    storedRef,
    url: resolveAssetUrl(storedRef),
  };
}
