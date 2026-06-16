import { getToken } from "../auth";
import { getActingOwnerId, getImpersonationToken } from "../actingOwner";
import { ApiError } from "./errors";
import { buildApiUrl } from "./config";
import { handleUnauthorizedResponse } from "./handleUnauthorized";

/** Default GET retries on transient network failure (max 1 extra attempt). */
const DEFAULT_GET_RETRIES = 1;

/**
 * @param {Response} res
 * @returns {Promise<unknown>}
 */
async function parseResponseBody(res) {
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json().catch(() => null);
  }
  return res.text().catch(() => "");
}

/**
 * Laravel validation errors: { message, errors: { field: ["..."] } }
 */
function messageFromErrorPayload(payload, status) {
  if (!payload || typeof payload !== "object") {
    return `Request failed (${status}).`;
  }
  const errs = payload.errors;
  if (errs && typeof errs === "object" && !Array.isArray(errs)) {
    const parts = [];
    for (const val of Object.values(errs)) {
      const line = Array.isArray(val) ? val[0] : String(val);
      if (line) parts.push(line);
    }
    if (parts.length) return parts.join(" ");
  }
  if (typeof payload.message === "string" && payload.message.trim()) {
    return payload.message.trim();
  }
  return `Request failed (${status}).`;
}

function warnRetry(path, method, attempt, err) {
  if (typeof console === "undefined" || !console.warn) return;
  console.warn(
    `[Tawlah API] ${method} ${path} failed (attempt ${attempt + 1}), retrying…`,
    err?.message || err,
  );
}

/**
 * Central HTTP helper — Bearer token, JSON, ApiError, optional GET retry.
 *
 * @param {string} path - e.g. `/menus` (leading slash optional)
 * @param {object} [options]
 * @param {string} [options.method]
 * @param {unknown} [options.body]
 * @param {string} [options.token]
 * @param {boolean} [options.skipAuth]
 * @param {Record<string, string>} [options.headers]
 * @param {number} [options.retries] - override default (GET defaults to 1)
 * @param {AbortSignal} [options.signal]
 * @param {RequestCache} [options.cache]
 */
export async function apiRequest(path, options = {}) {
  return coreRequest(path, options);
}

/**
 * @param {string} path
 * @param {object} rawOptions
 */
async function coreRequest(path, rawOptions = {}) {
  const {
    method = "GET",
    body,
    token,
    skipAuth = false,
    headers: extraHeaders = {},
    retries: retriesOpt,
    signal,
    cache,
  } = rawOptions;

  const authToken = skipAuth ? "" : token ?? getToken();
  const headers = { Accept: "application/json", ...extraHeaders };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  const actingOwnerId = getActingOwnerId();
  if (actingOwnerId) headers["X-Safrah-Owner-Id"] = actingOwnerId;
  const impersonationToken = getImpersonationToken();
  if (impersonationToken) headers["X-Safrah-Impersonation-Token"] = impersonationToken;
  if (rawOptions.idempotencyKey) headers["Idempotency-Key"] = String(rawOptions.idempotencyKey);

  let fetchBody;
  if (body !== undefined && method !== "GET" && method !== "HEAD") {
    headers["Content-Type"] = "application/json";
    fetchBody = JSON.stringify(body);
  }

  const url = buildApiUrl(path);
  const maxRetries =
    retriesOpt !== undefined ? retriesOpt : method === "GET" ? DEFAULT_GET_RETRIES : 0;

  let lastErr;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, {
        method,
        headers,
        body: fetchBody,
        signal,
        cache: cache ?? "default",
      });

      const payload = await parseResponseBody(res);

      if (!res.ok) {
        if (res.status === 401 && !skipAuth && authToken) {
          handleUnauthorizedResponse();
        }
        const msg = messageFromErrorPayload(payload, res.status);
        throw new ApiError(String(msg), res.status, payload);
      }

      return payload;
    } catch (e) {
      if (e instanceof ApiError) throw e;
      lastErr = e;
      const canRetry = method === "GET" && attempt < maxRetries;
      if (!canRetry) {
        throw e instanceof Error ? e : new Error(String(e));
      }
      warnRetry(path, method, attempt, e);
      await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

/**
 * Fluent API — prefer this for new code.
 * Paths are relative to API base (e.g. `/menus`, `/menus/1`).
 */
export const api = {
  /**
   * @param {string} url
   * @param {Omit<Parameters<typeof coreRequest>[1], "method" | "body">} [options]
   */
  get(url, options = {}) {
    return coreRequest(url, { ...options, method: "GET", body: undefined });
  },

  /**
   * @param {string} url
   * @param {unknown} [body]
   * @param {Omit<Parameters<typeof coreRequest>[1], "method" | "body">} [options]
   */
  post(url, body, options = {}) {
    return coreRequest(url, { ...options, method: "POST", body });
  },

  /**
   * @param {string} url
   * @param {unknown} [body]
   * @param {Omit<Parameters<typeof coreRequest>[1], "method" | "body">} [options]
   */
  put(url, body, options = {}) {
    return coreRequest(url, { ...options, method: "PUT", body });
  },

  /**
   * @param {string} url
   * @param {unknown} [body]
   * @param {Omit<Parameters<typeof coreRequest>[1], "method" | "body">} [options]
   */
  patch(url, body, options = {}) {
    return coreRequest(url, { ...options, method: "PATCH", body });
  },

  /**
   * @param {string} url
   * @param {Omit<Parameters<typeof coreRequest>[1], "method" | "body">} [options]
   */
  delete(url, options = {}) {
    return coreRequest(url, { ...options, method: "DELETE", body: undefined });
  },
};

/**
 * Unauthenticated JSON GET (published menu, etc.).
 */
export async function publicJson(path, init = {}) {
  const url = buildApiUrl(path);
  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init.headers,
    },
    cache: init.cache ?? "no-store",
  });
  const payload = await parseResponseBody(res);
  if (!res.ok) {
    const msg =
      (payload && typeof payload === "object" && payload.message) ||
      `Request failed (${res.status}).`;
    throw new ApiError(String(msg), res.status, payload);
  }
  return payload;
}

/**
 * Multipart upload — browser sets Content-Type boundary.
 */
export async function uploadForm(path, formData, options = {}) {
  const { token } = options;
  const authToken = token ?? getToken();
  const headers = { Accept: "application/json" };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const res = await fetch(buildApiUrl(path), {
    method: "POST",
    headers,
    body: formData,
  });

  const payload = await parseResponseBody(res);
  if (!res.ok) {
    if (res.status === 401 && authToken) {
      handleUnauthorizedResponse();
    }
    const msg =
      (payload && typeof payload === "object" && payload.message) ||
      `Upload failed (${res.status}).`;
    throw new ApiError(String(msg), res.status, payload);
  }
  return payload;
}
