"use client";

import { getToken } from "../../lib/auth";

/**
 * @param {object} body
 */
export async function translateMenuContent(body) {
  const token = getToken();
  const res = await fetch("/api/ai/menu-translate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message || "Translation failed.");
  return json?.data ?? json;
}
