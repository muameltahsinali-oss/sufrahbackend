import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl, toStoredAssetRef } from "./assetUrl";

/**
 * Upload a menu-scoped image (logo, cover, or item).
 * Returns a portable stored ref for persistence and a resolved URL for immediate preview.
 */
export async function uploadMenuImage(menuId, kind, file) {
  const form = new FormData();
  form.set("kind", kind);
  form.set("file", file);
  const json = await menuApi.uploadMenuAsset(menuId, form);
  const storedRef = toStoredAssetRef(
    json?.data?.path ? `/storage/${String(json.data.path).replace(/^\/+/, "")}` : json?.data?.url,
  );
  return {
    storedRef,
    url: resolveAssetUrl(storedRef),
  };
}
