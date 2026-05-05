import { menuApi } from "../../features/menu/menu.api";
import { resolveAssetUrl } from "./assetUrl";

/**
 * Upload a menu-scoped image (logo, cover, or item) and return a resolved public URL.
 */
export async function uploadMenuImage(menuId, kind, file) {
  const form = new FormData();
  form.set("kind", kind);
  form.set("file", file);
  const json = await menuApi.uploadMenuAsset(menuId, form);
  return resolveAssetUrl(json?.data?.url);
}
