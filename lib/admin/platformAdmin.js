/**
 * Platform admin role — must match backend `users.role` (or equivalent).
 * @param {{ role?: string } | null | undefined} user
 */
export function isPlatformAdmin(user) {
  return String(user?.role || "").toLowerCase() === "platform_admin";
}
