import { buildApiUrl } from "./config";

const MENU_PHOTO_ROLES = new Set(["owner", "platform_admin", "sales_rep", "sales_manager", "reseller"]);

/**
 * Verify Bearer token from a Next.js Route Handler request against Laravel /auth/me.
 * @param {Request} request
 * @param {{ roles?: Set<string> }} [options]
 */
export async function verifyBearerFromRequest(request, options = {}) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) {
    return { ok: false, status: 401, message: "Authentication required." };
  }

  let res;
  try {
    res = await fetch(buildApiUrl("/auth/me"), {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    return { ok: false, status: 503, message: "Could not verify session." };
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    return { ok: false, status: 401, message: "Invalid or expired session." };
  }

  const user = json?.data?.user ?? json?.user ?? null;
  if (!user || typeof user !== "object") {
    return { ok: false, status: 401, message: "Invalid session." };
  }

  const allowedRoles = options.roles ?? MENU_PHOTO_ROLES;
  const role = String(user.role || "").toLowerCase();
  if (allowedRoles.size && !allowedRoles.has(role)) {
    return { ok: false, status: 403, message: "You do not have permission to use this feature." };
  }

  return { ok: true, user };
}
