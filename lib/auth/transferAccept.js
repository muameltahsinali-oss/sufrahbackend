import { resellerApi } from "../../features/reseller/reseller.api";
import { readReferralCodeFromCookie } from "./referralCookie";

/**
 * Accept a pending menu ownership transfer when an owner lands with ?transfer=token.
 * Non-blocking: login still succeeds if acceptance fails.
 */
export async function tryAcceptMenuTransfer(transferToken, user) {
  const token = String(transferToken || "").trim();
  if (!token) return { ok: false, skipped: true };
  if (String(user?.role || "").toLowerCase() !== "owner") {
    return { ok: false, skipped: true, reason: "not_owner" };
  }

  const referralCode = readReferralCodeFromCookie();
  const body = referralCode ? { referral_code: referralCode } : {};

  try {
    const res = await resellerApi.acceptTransfer(token, body);
    return { ok: true, data: res?.data ?? null };
  } catch (err) {
    return { ok: false, error: err?.message || "transfer_accept_failed" };
  }
}

export function readTransferTokenFromSearch(search = "") {
  if (typeof window !== "undefined" && !search) {
    return new URLSearchParams(window.location.search).get("transfer") || "";
  }
  return new URLSearchParams(search).get("transfer") || "";
}
