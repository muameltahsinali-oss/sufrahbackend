import { api } from "./apiClient";

export const subscriptionApi = {
  getUsage: () => api.get("/billing/usage"),

  checkUsage: (metric, amount = 1) =>
    api.post("/billing/usage/check", { metric, amount }),

  consumeUsage: (metric, amount = 1) =>
    api.post("/billing/usage/consume", { metric, amount }),
};

/**
 * Server-side quota check via Laravel (used from Next.js route handlers).
 * @param {string} token Bearer token
 * @param {string} metric
 * @param {{ consume?: boolean }} [options]
 */
export async function assertServerAiQuota(token, metric, options = {}) {
  const { buildApiUrl } = await import("./config");
  const path = options.consume ? "/billing/usage/consume" : "/billing/usage/check";
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (options.ownerId) headers["X-Safrah-Owner-Id"] = String(options.ownerId);
  if (options.impersonationToken) {
    headers["X-Safrah-Impersonation-Token"] = String(options.impersonationToken);
  }
  const res = await fetch(buildApiUrl(path), {
    method: "POST",
    headers,
    body: JSON.stringify({ metric, amount: 1 }),
    cache: "no-store",
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      code: json?.code || (res.status === 429 ? "quota_exceeded" : "subscription_required"),
      message:
        json?.code === "import_cooldown"
          ? json?.message || "Import cooldown active. Please wait one hour after every two imports."
          : json?.message || "Usage limit reached.",
      importRateLimit: json?.import_rate_limit ?? null,
    };
  }

  return { ok: true, data: json?.data ?? json };
}
