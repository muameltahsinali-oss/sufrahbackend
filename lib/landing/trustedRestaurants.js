/**
 * شعارات الشركاء — أضف menuSlug نفس slug المنيو المنشور لربط الشعار بالقائمة.
 * @typedef {{ id: string; name: string; logoUrl?: string | null; menuSlug?: string | null }} TrustedRestaurant
 */

/** @type {TrustedRestaurant[]} */
export const DEFAULT_TRUSTED_RESTAURANTS = [
  { id: "1", name: "Nouri", menuSlug: "" },
  { id: "2", name: "Maison", menuSlug: "" },
  { id: "3", name: "Atlas Kitchen", menuSlug: "" },
  { id: "4", name: "Souk & Fire", menuSlug: "" },
  { id: "5", name: "Velvet Room", menuSlug: "" },
  { id: "6", name: "Harbor", menuSlug: "" },
];
