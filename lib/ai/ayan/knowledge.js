import { buildApiUrl } from "../../api/config";

/**
 * Fetch published knowledge articles for Ayan system prompt injection.
 */
export async function fetchKnowledgeForPrompt({ token, audience, locale }) {
  try {
    const params = new URLSearchParams({
      audience: audience || "owner",
      locale: locale === "en" ? "en" : "ar",
    });
    const res = await fetch(buildApiUrl(`/support/knowledge?${params}`), {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) return [];
    const articles = json?.data ?? [];
    return Array.isArray(articles) ? articles.slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function formatKnowledgeForPrompt(articles) {
  if (!articles?.length) return "";
  return articles
    .map((a, i) => `${i + 1}. ${a.title}\n${a.body}`)
    .join("\n\n");
}
