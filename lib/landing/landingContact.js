import { buildSupportWhatsAppUrl, normalizeWaNumber } from "../support/contact";

/** Default placeholder until production WhatsApp is configured. */
const DEFAULT_WHATSAPP = "9647701234567";

/**
 * @param {boolean} isAr
 */
export function getLandingWhatsAppUrl(isAr = true) {
  const raw =
    process.env.NEXT_PUBLIC_TAWLAH_WHATSAPP ||
    process.env.NEXT_PUBLIC_LANDING_WHATSAPP ||
    DEFAULT_WHATSAPP;

  const digits = normalizeWaNumber(raw);
  if (!digits) return "";

  const message = isAr
    ? "مرحباً، أريد الاستفسار عن منصة طاولة للمنيو الرقمي."
    : "Hello, I'd like to learn more about Tawlah digital menus.";

  return buildSupportWhatsAppUrl(digits, message);
}

export function hasLandingWhatsApp() {
  return Boolean(getLandingWhatsAppUrl(true));
}
