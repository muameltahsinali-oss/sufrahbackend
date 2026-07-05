import { clearAuthSession } from "../authSession";
import { STR } from "../i18n/dictionaries";
import { useLocaleStore } from "../../store/localeStore";
import { useToastStore } from "../../components/ui/toastStore";
import { isGuestMenuRoute } from "../routes/isGuestMenuRoute";

let unauthorizedHandled = false;

/** Call after successful login so a later 401 can run the flow again. */
export function resetUnauthorizedHandled() {
  unauthorizedHandled = false;
}

function sessionCopy(key) {
  const loc =
    typeof window !== "undefined" && useLocaleStore.getState().locale === "ar" ? "ar" : "en";
  const row = STR[key];
  if (!row) return "";
  return row[loc] || row.en || "";
}

/**
 * Clears auth, shows toast, redirects to login with `next` (browser only).
 * Idempotent for concurrent 401s. Skips on `/auth/*` routes.
 */
export function handleUnauthorizedResponse() {
  if (typeof window === "undefined") return;
  const path = window.location.pathname || "";
  if (path.startsWith("/auth/")) return;
  if (isGuestMenuRoute(path)) return;
  if (unauthorizedHandled) return;
  unauthorizedHandled = true;

  clearAuthSession();

  const title = sessionCopy("auth.sessionExpired.title");
  const message = sessionCopy("auth.sessionExpired.message");
  useToastStore.getState().push({
    title,
    message,
    variant: "danger",
    timeoutMs: 4200,
  });

  const next = `${path}${window.location.search}`;
  const loginUrl = path.startsWith("/admin")
    ? `/auth/admin-login?next=${encodeURIComponent(next)}`
    : `/auth/login?next=${encodeURIComponent(next)}`;

  window.setTimeout(() => {
    window.location.assign(loginUrl);
  }, 200);
}
