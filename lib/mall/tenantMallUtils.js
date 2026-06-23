/** @typedef {{ id?: number|string, name?: string, slug?: string, settings?: object, pivot?: { status?: string, joined_at?: string, subscription_ends_at?: string } }} MallLink */

/**
 * @param {object|null|undefined} menu
 * @returns {MallLink|null}
 */
export function getPrimaryMall(menu) {
  const malls = Array.isArray(menu?.malls) ? menu.malls : [];
  if (!malls.length) return null;
  const active = malls.find((m) => String(m?.pivot?.status || m?.status || "").toLowerCase() === "active");
  return active || malls[0];
}

/**
 * @param {object|null|undefined} menu
 * @returns {"active"|"pending"|"suspended"|string}
 */
export function getMallPivotStatus(menu) {
  const mall = getPrimaryMall(menu);
  const status = mall?.pivot?.status || mall?.status;
  return String(status || "pending").toLowerCase();
}

export function isMallVisibilityBlocked(menu) {
  const status = getMallPivotStatus(menu);
  return status === "pending" || status === "suspended";
}

/**
 * @param {Array<object>|null|undefined} menus
 */
export function isMallOnlyOwner(menus) {
  const list = Array.isArray(menus) ? menus : [];
  if (!list.length) return false;
  return list.every((m) => Boolean(m?.is_mall_restaurant));
}

/**
 * @param {Array<object>|null|undefined} menus
 */
export function isMallCashier(menus) {
  const list = Array.isArray(menus) ? menus : [];
  if (!list.length) return false;
  return list.some((m) => Boolean(m?.is_mall_restaurant));
}
