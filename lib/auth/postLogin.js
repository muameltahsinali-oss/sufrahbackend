import { api } from "../api";
import { resetUnauthorizedHandled } from "../api/handleUnauthorized";
import { setToken } from "../auth";
import { setAuthUser } from "../authSession";
import { tryAcceptMenuTransfer } from "./transferAccept";
import { isMallCashier } from "../mall/tenantMallUtils";

export const DEFAULT_DASHBOARD_PATH = "/dashboard";

export function normalizeNextPath(nextPathRaw) {
  const value = typeof nextPathRaw === "string" ? nextPathRaw : "";
  if (
    value.startsWith("/app") ||
    value.startsWith("/dashboard") ||
    value.startsWith("/tenant-dashboard") ||
    value.startsWith("/admin") ||
    value.startsWith("/rep") ||
    value.startsWith("/reseller") ||
    value.startsWith("/sales") ||
    value.startsWith("/mall-dashboard")
  ) {
    return value;
  }
  return DEFAULT_DASHBOARD_PATH;
}

export function resolvePostLoginPath(userRole, nextPath, options = {}) {
  const role = String(userRole || "").toLowerCase();

  if (options.restaurantAppSurface) {
    if (role === "cashier") return "/app/orders";
    if (role === "owner") {
      if (typeof nextPath === "string" && nextPath.startsWith("/app")) return nextPath;
      return "/app/home";
    }
    // Non restaurant roles are rejected by the app gate after login.
    return "/app/login?error=role";
  }

  if (role === "cashier") {
    return options.isMallCashier ? "/tenant-dashboard/orders" : "/dashboard/orders";
  }
  if (role === "platform_admin") return nextPath.startsWith("/admin") ? nextPath : "/admin";
  if (role === "mall_owner") {
    if (nextPath.startsWith("/mall-dashboard")) return nextPath;
    return "/mall-dashboard";
  }
  if (role === "sales_manager") {
    if (nextPath.startsWith("/dashboard")) return nextPath;
    return nextPath.startsWith("/sales") ? nextPath : "/sales";
  }
  if (role === "sales_rep") {
    if (nextPath.startsWith("/dashboard")) return nextPath;
    return nextPath.startsWith("/rep") ? nextPath : "/rep";
  }
  if (role === "reseller") {
    return nextPath.startsWith("/reseller") ? nextPath : "/reseller";
  }
  if (nextPath.startsWith("/tenant-dashboard")) return nextPath;
  return nextPath.startsWith("/dashboard") ? nextPath : DEFAULT_DASHBOARD_PATH;
}

/**
 * Persist session and resolve the post-auth destination (onboarding, dashboard, etc.).
 */
export async function completeAuthLogin({
  token,
  user,
  nextPath,
  transferToken,
  setFromApiUser,
  setAuthOnboardingCompletedFor,
  restaurantAppSurface = false,
}) {
  if (!token) {
    throw new Error("Missing auth token.");
  }

  setToken(token);
  resetUnauthorizedHandled();
  setAuthUser(user);
  if (user) {
    setFromApiUser(user);
  }

  const userId = user?.id ? String(user.id) : "";
  const role = String(user?.role || "").toLowerCase();
  const eligibleForAuthOnboarding = role === "owner" && !restaurantAppSurface;
  let targetPath = resolvePostLoginPath(user?.role, nextPath, { restaurantAppSurface });
  let menus = [];

  if (role === "cashier" || role === "owner") {
    try {
      const menusJson = await api.get("/menus");
      menus = Array.isArray(menusJson?.data) ? menusJson.data : [];
    } catch {
      // If menus check fails, keep default route.
    }
  }

  if (restaurantAppSurface) {
    if (role !== "owner" && role !== "cashier") {
      return "/app/login?error=role";
    }
    if (role === "owner" && menus.length > 1) {
      return "/app/select-menu";
    }
    if (role === "cashier") {
      return resolvePostLoginPath(role, nextPath, {
        restaurantAppSurface: true,
        isMallCashier: isMallCashier(menus),
      });
    }
    return resolvePostLoginPath(role, nextPath, { restaurantAppSurface: true });
  }

  if (role === "cashier") {
    targetPath = resolvePostLoginPath(user?.role, nextPath, { isMallCashier: isMallCashier(menus) });
  } else if (eligibleForAuthOnboarding && userId) {
    const hasAnyMenus = menus.length > 0;
    const mallMenus = menus.filter((m) => Boolean(m?.is_mall_restaurant));
    const isMallOnlyOwner = hasAnyMenus && mallMenus.length > 0 && mallMenus.length === menus.length;

    const shouldRouteToAuthOnboarding = !hasAnyMenus;
    setAuthOnboardingCompletedFor(userId, !shouldRouteToAuthOnboarding);
    if (shouldRouteToAuthOnboarding) {
      targetPath = "/auth/onboarding";
    } else if (isMallOnlyOwner) {
      targetPath = nextPath.startsWith("/tenant-dashboard") ? nextPath : "/tenant-dashboard";
    }
  } else if (userId) {
    setAuthOnboardingCompletedFor(userId, true);
  }

  const transferResult = await tryAcceptMenuTransfer(transferToken, user);
  if (transferResult.ok && transferResult.data?.menu_id) {
    targetPath = "/dashboard/menu";
  }

  return targetPath;
}
