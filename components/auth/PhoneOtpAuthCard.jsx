"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { ApiError } from "../../lib/api/errors";
import { resetUnauthorizedHandled } from "../../lib/api/handleUnauthorized";
import { isAuthenticated, setToken } from "../../lib/auth";
import { getAuthUser, setAuthUser } from "../../lib/authSession";
import { Button } from "../ui/Button";
import { BrandLogo } from "../ui/BrandLogo";
import { useI18n } from "../../lib/i18n/useI18n";
import { useUserPlanStore } from "../../store/userPlanStore";
import { useDashboardUxStore } from "../../store/dashboardUxStore";
import { isMallCashier } from "../../lib/mall/tenantMallUtils";

const OTP_LENGTH = 6;
const PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;
const OWNER_NAME_MIN = 2;
const OWNER_NAME_MAX = 120;
const DEFAULT_DASHBOARD_PATH = "/dashboard";

function normalizePhone(value) {
  const cleaned = String(value || "").trim().replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
}

function normalizeNextPath(nextPathRaw) {
  const value = typeof nextPathRaw === "string" ? nextPathRaw : "";
  if (
    value.startsWith("/dashboard") ||
    value.startsWith("/tenant-dashboard") ||
    value.startsWith("/admin") ||
    value.startsWith("/rep") ||
    value.startsWith("/sales") ||
    value.startsWith("/mall-dashboard")
  ) {
    return value;
  }
  return DEFAULT_DASHBOARD_PATH;
}

function resolvePostLoginPath(userRole, nextPath, options = {}) {
  const role = String(userRole || "").toLowerCase();
  if (role === "cashier") {
    return options.isMallCashier ? "/tenant-dashboard/orders" : "/dashboard/orders";
  }
  if (role === "platform_admin") return nextPath.startsWith("/admin") ? nextPath : "/admin";
  if (role === "mall_owner") {
    if (nextPath.startsWith("/mall-dashboard")) return nextPath;
    return "/mall-dashboard";
  }
  if (role === "sales_manager") {
    if (nextPath.startsWith("/dashboard")) return nextPath;
    return nextPath.startsWith("/sales") ? nextPath : "/sales";
  }
  if (role === "sales_rep") {
    if (nextPath.startsWith("/dashboard")) return nextPath;
    return nextPath.startsWith("/rep") ? nextPath : "/rep";
  }
  if (nextPath.startsWith("/tenant-dashboard")) return nextPath;
  return nextPath.startsWith("/dashboard") ? nextPath : DEFAULT_DASHBOARD_PATH;
}

export default function PhoneOtpAuthCard({ mode = "login" }) {
  const router = useRouter();
  const { t, dir } = useI18n();
  const setFromApiUser = useUserPlanStore((s) => s.setFromApiUser);
  const setAuthOnboardingCompletedFor = useDashboardUxStore((s) => s.setAuthOnboardingCompletedFor);
  const errId = useId();
  const phoneInputId = useId();
  const nameInputId = useId();
  const otpRefs = useRef([]);
  const isRegister = mode === "register";

  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("+964");
  const [otpDigits, setOtpDigits] = useState(Array.from({ length: OTP_LENGTH }, () => ""));
  const [step, setStep] = useState("phone");
  const [loadingSend, setLoadingSend] = useState(false);
  const [loadingVerify, setLoadingVerify] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({ phone: "", code: "", name: "" });
  const [nextPath, setNextPath] = useState(DEFAULT_DASHBOARD_PATH);
  const [cooldown, setCooldown] = useState(0);
  const [verifiedPhone, setVerifiedPhone] = useState("");

  const normalizedPhone = useMemo(() => normalizePhone(phone), [phone]);
  const trimmedOwnerName = useMemo(() => displayName.trim(), [displayName]);
  const phoneLooksValid = PHONE_REGEX.test(normalizedPhone);
  const otpCode = otpDigits.join("");
  const canVerify = otpCode.length === OTP_LENGTH && otpDigits.every((d) => /^\d$/.test(d));
  const isSendingCooldown = cooldown > 0;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const nextPathRaw = new URLSearchParams(window.location.search).get("next");
    setNextPath(normalizeNextPath(nextPathRaw));
  }, []);

  useEffect(() => {
    if (!isAuthenticated()) return;
    const authUser = getAuthUser();
    (async () => {
      let isMallCashierUser = false;
      if (authUser?.role === "cashier") {
        try {
          const menusJson = await api.get("/menus");
          const menus = Array.isArray(menusJson?.data) ? menusJson.data : [];
          isMallCashierUser = isMallCashier(menus);
        } catch {
          // keep default cashier path
        }
      }
      router.replace(resolvePostLoginPath(authUser?.role, nextPath, { isMallCashier: isMallCashierUser }));
    })();
  }, [nextPath, router]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (step !== "otp") return;
    otpRefs.current[0]?.focus();
  }, [step]);

  function handlePhoneChange(e) {
    let val = e.target.value;
    // Strip non-digits except +
    let cleaned = val.replace(/[^\d+]/g, "");

    const prefixSubstrings = ["+964", "+96", "+9", "+", "", "964", "96", "9"];

    if (prefixSubstrings.includes(cleaned)) {
      cleaned = "+964";
    } else if (!cleaned.startsWith("+964")) {
      const digits = cleaned.replace(/\D/g, "");
      if (digits.startsWith("964")) {
        cleaned = "+" + digits;
      } else if (digits.startsWith("0")) {
        cleaned = "+964" + digits.slice(1);
      } else {
        cleaned = "+964" + digits;
      }
    } else {
      // Check if user typed leading 0 right after +964 and strip it
      const afterPrefix = cleaned.slice(4);
      if (afterPrefix.startsWith("0")) {
        cleaned = "+964" + afterPrefix.slice(1);
      }
    }

    const prefix = "+964";
    const restDigits = cleaned.slice(prefix.length).replace(/\D/g, "");
    setPhone(prefix + restDigits);
  }

  async function sendOtp(e) {
    if (e?.preventDefault) e.preventDefault();
    if (loadingSend) return;
    setError("");
    setFieldErrors({ phone: "", code: "", name: "" });

    if (isRegister) {
      if (trimmedOwnerName.length < OWNER_NAME_MIN) {
        setFieldErrors((prev) => ({ ...prev, name: t("auth.register.ownerNameRequired") }));
        return;
      }
      if (trimmedOwnerName.length > OWNER_NAME_MAX) {
        setFieldErrors((prev) => ({ ...prev, name: t("auth.register.ownerNameTooLong") }));
        return;
      }
    }

    if (!phoneLooksValid) {
      setFieldErrors((prev) => ({ ...prev, phone: t("auth.otp.invalidPhone") }));
      return;
    }

    setLoadingSend(true);
    try {
      const json = await api.post("/auth/send-otp", { phone: normalizedPhone }, { skipAuth: true });
      const serverPhone = json?.data?.phone || normalizedPhone;
      setVerifiedPhone(serverPhone);
      setPhone(serverPhone);
      setOtpDigits(Array.from({ length: OTP_LENGTH }, () => ""));
      setCooldown(60);
      setStep("otp");
    } catch (err) {
      if (err instanceof ApiError) {
        const errors = err?.payload?.errors;
        if (errors && typeof errors === "object") {
          setFieldErrors({
            phone: Array.isArray(errors.phone) ? String(errors.phone[0] || "") : "",
            code: "",
            name: Array.isArray(errors.name) ? String(errors.name[0] || "") : "",
          });
        }
        if (err.status === 429) {
          const retryRaw = err?.payload?.data?.retry_after_seconds;
          const retrySeconds = Number.isFinite(Number(retryRaw)) ? Math.max(1, Math.ceil(Number(retryRaw))) : 60;
          setCooldown(retrySeconds);
          setError(t("auth.otp.tooManyRequests"));
          return;
        }
      }
      setError(err?.message || t("auth.otp.sendFail"));
    } finally {
      setLoadingSend(false);
    }
  }

  async function verifyOtp(e) {
    e.preventDefault();
    if (loadingVerify) return;
    setError("");
    setFieldErrors((prev) => ({ ...prev, code: "", name: "" }));

    if (!canVerify) {
      setFieldErrors((prev) => ({ ...prev, code: t("auth.otp.requiredCode") }));
      return;
    }

    setLoadingVerify(true);
    try {
      const verifyBody = { phone: verifiedPhone || normalizedPhone, code: otpCode };
      if (isRegister && trimmedOwnerName.length >= OWNER_NAME_MIN) {
        verifyBody.name = trimmedOwnerName.slice(0, OWNER_NAME_MAX);
      }

      const json = await api.post("/auth/verify-otp", verifyBody, { skipAuth: true });

      const token = json?.data?.token;
      const user = json?.data?.user || null;
      if (!token) throw new Error(t("auth.otp.verifyFail"));
      setToken(token);
      resetUnauthorizedHandled();
      setAuthUser(user);
      if (user) {
        setFromApiUser(user);
      }
      const userId = user?.id ? String(user.id) : "";
      const role = String(user?.role || "").toLowerCase();
      const eligibleForAuthOnboarding = role === "owner";
      let targetPath = resolvePostLoginPath(user?.role, nextPath);
      let menus = [];

      if (role === "cashier" || eligibleForAuthOnboarding) {
        try {
          const menusJson = await api.get("/menus");
          menus = Array.isArray(menusJson?.data) ? menusJson.data : [];
        } catch {
          // If menus check fails, keep default route.
        }
      }

      if (role === "cashier") {
        targetPath = resolvePostLoginPath(user?.role, nextPath, { isMallCashier: isMallCashier(menus) });
      } else if (eligibleForAuthOnboarding && userId) {
        const hasAnyMenus = menus.length > 0;
        const mallMenus = menus.filter((m) => Boolean(m?.is_mall_restaurant));
        const isMallOnlyOwner = hasAnyMenus && mallMenus.length > 0 && mallMenus.length === menus.length;

        const shouldRouteToAuthOnboarding = !hasAnyMenus;
        setAuthOnboardingCompletedFor(userId, !shouldRouteToAuthOnboarding);
        if (shouldRouteToAuthOnboarding) {
          targetPath = "/auth/onboarding";
        } else if (isMallOnlyOwner) {
          targetPath = nextPath.startsWith("/tenant-dashboard") ? nextPath : "/tenant-dashboard";
        }
      } else if (userId) {
        // Roles outside owner path bypass onboarding gate.
        setAuthOnboardingCompletedFor(userId, true);
      }

      router.push(targetPath);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        const errors = err?.payload?.errors;
        if (errors && typeof errors === "object") {
          setFieldErrors((prev) => ({
            ...prev,
            code: Array.isArray(errors.code) ? String(errors.code[0] || "") : "",
            phone: Array.isArray(errors.phone) ? String(errors.phone[0] || "") : prev.phone,
            name: Array.isArray(errors.name) ? String(errors.name[0] || "") : prev.name,
          }));
        }
        if (err.status === 429) {
          setError(t("auth.otp.verifyTooManyRequests"));
          return;
        }
      }
      setError(err?.message || t("auth.otp.verifyFail"));
    } finally {
      setLoadingVerify(false);
    }
  }

  function handleOtpChange(index, value) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index, event) {
    if (event.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      otpRefs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      event.preventDefault();
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpPaste(event) {
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
    if (!digits.length) return;
    event.preventDefault();
    const next = Array.from({ length: OTP_LENGTH }, (_, idx) => digits[idx] || "");
    setOtpDigits(next);
    const focusIndex = Math.min(digits.length, OTP_LENGTH - 1);
    otpRefs.current[focusIndex]?.focus();
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-6" dir={dir}>
      {/* Header Info */}
      <div className="space-y-4">
        {/* Brand Logo */}
        <div>
          <BrandLogo isAr={dir === "rtl"} onDark={false} className="max-h-8" />
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
            {isRegister ? t("auth.otp.registerTitle") : t("auth.otp.loginTitle")}
          </h1>
          <p className="text-sm leading-relaxed text-zinc-500">
            {isRegister ? t("auth.otp.registerSub") : t("auth.otp.loginSub")}
          </p>
        </div>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center gap-4 border-b border-zinc-100 pb-4 select-none">
        <span className={`text-xs font-semibold uppercase tracking-wider transition ${step === "phone" ? "text-brand" : "text-zinc-400"}`}>
          {t("auth.otp.phoneLabel")}
        </span>
        <span className="text-zinc-300 text-xs">/</span>
        <span className={`text-xs font-semibold uppercase tracking-wider transition ${step === "otp" ? "text-brand" : "text-zinc-400"}`}>
          {t("auth.otp.verifyButton")}
        </span>
      </div>

      {/* Main Error */}
      {error ? (
        <div
          id={errId}
          role="alert"
          className="rounded-xl border border-red-100 bg-red-50/50 px-4 py-3 text-sm font-medium text-red-800 transition animate-in fade-in-50"
        >
          {error}
        </div>
      ) : null}

      {/* Forms */}
      {step === "phone" ? (
        <form onSubmit={sendOtp} className="space-y-4" noValidate>
          {isRegister ? (
            <div>
              <label htmlFor={nameInputId} className="block text-sm font-semibold text-zinc-700 mb-1.5">
                {t("auth.register.ownerNameLabel")}
              </label>
              <input
                id={nameInputId}
                type="text"
                autoComplete="name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-zinc-200 bg-white text-zinc-900 placeholder-zinc-400 text-sm focus:border-brand focus:ring-2 focus:ring-brand/20 outline-none transition shadow-sm"
                placeholder={t("auth.register.ownerNamePlaceholder")}
              />
              {fieldErrors.name ? <p className="mt-1.5 text-xs text-red-600 font-medium">{fieldErrors.name}</p> : null}
            </div>
          ) : null}

          <div>
            <label htmlFor={phoneInputId} className="block text-sm font-semibold text-zinc-700 mb-1.5">
              {t("auth.otp.phoneLabel")}
            </label>
            <div className="relative flex items-center" dir="ltr">
              <span className="absolute left-4 text-base pointer-events-none select-none">
                🇮🇶
              </span>
              <input
                id={phoneInputId}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={handlePhoneChange}
                className="w-full h-12 pl-11 pr-4 rounded-xl border border-zinc-200 bg-white text-zinc-900 placeholder-zinc-400 text-sm focus:border-brand focus:ring-2 focus:ring-brand/20 outline-none transition shadow-sm font-mono text-left"
                placeholder="+964 770 123 4567"
              />
            </div>

            {fieldErrors.phone ? <p className="mt-1.5 text-xs text-red-600 font-medium">{fieldErrors.phone}</p> : null}
          </div>

          {isSendingCooldown ? (
            <p className="text-center text-xs text-zinc-500 font-medium bg-zinc-50 py-2 rounded-xl border border-zinc-100">
              {t("auth.otp.resendIn", { seconds: cooldown })}
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            className="w-full h-12 rounded-xl bg-brand text-white font-semibold shadow-md shadow-brand/20 hover:bg-brand/95 transition duration-300 flex items-center justify-center gap-2"
            loading={loadingSend}
            disabled={loadingSend || isSendingCooldown}
          >
            {loadingSend
              ? t("auth.otp.sending")
              : isSendingCooldown
                ? t("auth.otp.resendIn", { seconds: cooldown })
                : t("common.continue")}
          </Button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="space-y-4" noValidate>
          <div className="space-y-3">
            <p className="text-sm text-zinc-600 leading-relaxed">
              {t("auth.otp.sentTo")}{" "}
              <span className="font-semibold text-zinc-950 font-mono select-all">{verifiedPhone || normalizedPhone}</span>
            </p>
            <div className="grid grid-cols-6 gap-2 sm:gap-3" dir="ltr">
              {otpDigits.map((digit, idx) => (
                <input
                  key={`otp-${idx}`}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  className="h-12 sm:h-14 min-w-0 rounded-xl border border-zinc-200 bg-white text-center text-xl font-bold text-zinc-900 outline-none transition shadow-sm focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              ))}
            </div>
            {fieldErrors.code ? <p className="text-xs text-red-600 font-medium">{fieldErrors.code}</p> : null}
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full h-12 rounded-xl bg-brand text-white font-semibold shadow-md shadow-brand/20 hover:bg-brand/95 transition duration-300 flex items-center justify-center gap-2"
            loading={loadingVerify}
            disabled={loadingVerify || !canVerify}
          >
            {loadingVerify ? t("auth.otp.verifying") : t("auth.otp.verifyButton")}
          </Button>

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={sendOtp}
              disabled={loadingSend || isSendingCooldown}
              className="flex-1 h-12 rounded-xl border border-zinc-200 bg-zinc-50/50 hover:bg-zinc-100 text-zinc-700 font-medium transition duration-300"
            >
              {t("auth.otp.resend")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={() => {
                setStep("phone");
                setOtpDigits(Array.from({ length: OTP_LENGTH }, () => ""));
                setFieldErrors({ phone: "", code: "", name: "" });
                setError("");
              }}
              className="flex-1 h-12 rounded-xl text-zinc-600 hover:bg-zinc-50 font-medium transition duration-300"
            >
              {t("auth.otp.changePhone")}
            </Button>
          </div>
          <p aria-live="polite" className="text-xs text-zinc-500 text-center mt-2">
            {isSendingCooldown ? t("auth.otp.resendIn", { seconds: cooldown }) : t("auth.otp.resendReady")}
          </p>
        </form>
      )}

      {/* Switch mode link */}
      <div className="pt-4 border-t border-zinc-100 text-sm text-zinc-500 text-center">
        {isRegister ? t("auth.register.hasAccount") : t("auth.login.noAccount")}{" "}
        <Link
          href={isRegister ? "/auth/login" : "/auth/register"}
          className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 transition hover:decoration-brand"
        >
          {isRegister ? t("login.submit") : t("login.switchRegister")}
        </Link>
      </div>
    </div>
  );
}
