/**
 * Dashboard routes that require an active menu selection (or gate UI).
 * @param {string|null|undefined} pathname
 */
export function pathRequiresActiveMenu(pathname) {
  const p = String(pathname || "");
  if (!p.startsWith("/dashboard")) return false;
  if (
    p === "/dashboard" ||
    p === "/dashboard/create" ||
    p === "/dashboard/menus" ||
    p.startsWith("/dashboard/billing") ||
    p.startsWith("/dashboard/support") ||
    p.startsWith("/dashboard/settings")
  ) {
    return false;
  }
  return (
    p.startsWith("/dashboard/menu") ||
    p.startsWith("/dashboard/orders") ||
    p.startsWith("/dashboard/analytics") ||
    p.startsWith("/dashboard/ratings") ||
    p.startsWith("/dashboard/templates")
  );
}
