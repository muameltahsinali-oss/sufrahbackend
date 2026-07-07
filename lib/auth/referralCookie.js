/** Read safrah_ref referral cookie set by /r/{code} landing pages. */
export function readReferralCodeFromCookie() {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(/(?:^|;\s*)safrah_ref=([^;]*)/);
  return match ? decodeURIComponent(match[1]).trim() : "";
}
