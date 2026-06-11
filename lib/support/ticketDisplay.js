const AYAN_PREFIX_AR = "تحويل من محادثة Ayan:";
const AYAN_PREFIX_EN = "Escalated from Ayan chat:";

const TECH_LINE_RE = /^(Page|Plan|Role):/i;
const ROLE_LINE_RE = /^(user|assistant):\s*(.+)$/i;

export function isAyanHandoffTicket(ticket) {
  if (ticket?.source === "ayan_handoff") return true;
  const msg = String(ticket?.message || "");
  return msg.startsWith(AYAN_PREFIX_AR) || msg.startsWith(AYAN_PREFIX_EN);
}

function formatFromConversation(conversation) {
  const messages = conversation
    .map((m) => ({
      role: String(m?.role || "").toLowerCase(),
      content: String(m?.content || "").trim(),
    }))
    .filter((m) => m.content && (m.role === "user" || m.role === "assistant"));

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const summary = lastUser?.content || messages[0]?.content || "";

  return {
    source: "ayan_handoff",
    summary,
    preview: summary,
    messages,
  };
}

function parseAyanMessage(message) {
  const lines = String(message || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const messages = [];
  let summary = "";

  for (const line of lines) {
    if (line.startsWith(AYAN_PREFIX_AR) || line.startsWith(AYAN_PREFIX_EN)) continue;
    if (TECH_LINE_RE.test(line)) continue;

    const match = line.match(ROLE_LINE_RE);
    if (match) {
      const role = match[1].toLowerCase();
      const content = match[2].trim();
      messages.push({ role, content });
      if (role === "user") summary = content;
    }
  }

  if (!summary) {
    summary = messages.find((m) => m.role === "user")?.content || messages[0]?.content || "";
  }

  return {
    source: "ayan_handoff",
    summary,
    preview: summary,
    messages,
  };
}

/** @param {{ message?: string, source?: string, conversation?: Array<{role:string,content:string}> }} ticket */
export function parseTicketForDisplay(ticket) {
  if (Array.isArray(ticket?.conversation) && ticket.conversation.length > 0) {
    return formatFromConversation(ticket.conversation);
  }

  const message = String(ticket?.message || "").trim();
  if (!message) {
    return { source: "manual", summary: "", preview: "", messages: [] };
  }

  if (isAyanHandoffTicket(ticket)) {
    return parseAyanMessage(message);
  }

  return {
    source: "manual",
    summary: message,
    preview: message,
    messages: [],
  };
}

export function formatTicketDate(iso, locale = "ar") {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}
