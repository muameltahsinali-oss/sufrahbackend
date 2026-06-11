/**
 * Shared support contact helpers (WhatsApp, phone).
 */

export function normalizeWaNumber(value) {
  return String(value ?? "")
    .trim()
    .replace(/[^\d]/g, "");
}

export function resolveSupportWhatsAppNumber(settings) {
  const whatsapp = normalizeWaNumber(settings?.support_whatsapp);
  if (whatsapp) return whatsapp;
  return normalizeWaNumber(settings?.support_phone);
}

export function buildSupportWhatsAppUrl(phone, message = "") {
  const digits = normalizeWaNumber(phone);
  if (!digits) return "";
  const text = String(message || "").trim();
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/**
 * @param {object} input
 * @param {string} [input.locale]
 * @param {object} [input.user]
 * @param {string} [input.audience]
 * @param {string|number|null} [input.menuId]
 * @param {string} [input.menuName]
 * @param {object} [input.pageContext]
 * @param {Array<{role:string,content:string}>} [input.messages]
 */
export function buildAyanHandoffWhatsAppMessage(input = {}) {
  const isAr = input.locale !== "en";
  const userName = input.user?.name || (isAr ? "مستخدم طاولة" : "Tawlah user");
  const lines = [
    isAr ? "مرحباً فريق دعم طاولة 👋" : "Hello Tawlah support team 👋",
    isAr ? `أنا: ${userName}` : `I am: ${userName}`,
  ];

  if (input.audience) {
    lines.push(isAr ? `لوحة: ${input.audience}` : `Dashboard: ${input.audience}`);
  }
  if (input.menuName || input.menuId) {
    lines.push(
      isAr
        ? `القائمة: ${input.menuName || "—"} (${input.menuId || "—"})`
        : `Menu: ${input.menuName || "—"} (${input.menuId || "—"})`,
    );
  }
  if (input.pageContext?.current_path) {
    lines.push(isAr ? `الصفحة: ${input.pageContext.current_path}` : `Page: ${input.pageContext.current_path}`);
  }

  const recent = (input.messages || [])
    .filter((m) => m.role === "user" || m.role === "assistant")
    .slice(-4);

  if (recent.length) {
    lines.push("", isAr ? "آخر رسائل من محادثة أيان:" : "Recent Ayan chat messages:");
    for (const m of recent) {
      const who = m.role === "assistant" ? (isAr ? "أيان" : "Ayan") : isAr ? "أنا" : "Me";
      lines.push(`${who}: ${String(m.content || "").slice(0, 280)}`);
    }
  }

  lines.push("", isAr ? "أحتاج مساعدة من فريق الدعم." : "I need help from the support team.");
  return lines.join("\n");
}
