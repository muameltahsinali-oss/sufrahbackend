"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { ApiError } from "../../lib/api/errors";
import { isAuthenticated } from "../../lib/auth";
import { getAuthUser } from "../../lib/authSession";
import { completeAuthLogin, DEFAULT_DASHBOARD_PATH, normalizeNextPath, resolvePostLoginPath } from "../../lib/auth/postLogin";
import { readTransferTokenFromSearch, tryAcceptMenuTransfer } from "../../lib/auth/transferAccept";
import { readReferralCodeFromCookie } from "../../lib/auth/referralCookie";
import GoogleAuthButton from "./GoogleAuthButton";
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

function normalizePhone(value) {
  const cleaned = String(value || "").trim().replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
}

export default function PhoneOtpAuthCard({ mode = "login", surface = "web" }) {
  const router = useRouter();
  const { t, dir } = useI18n();
  const setFromApiUser = useUserPlanStore((s) => s.setFromApiUser);
  const setAuthOnboardingCompletedFor = useDashboardUxStore((s) => s.setAuthOnboardingCompletedFor);
  const restaurantAppSurface = surface === "restaurant-app";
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
  const [transferToken, setTransferToken] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [cooldownTotal, setCooldownTotal] = useState(60);
  const [verifiedPhone, setVerifiedPhone] = useState("");
  const [showPhoneAuth, setShowPhoneAuth] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const autoVerifyCodeRef = useRef("");

  const normalizedPhone = useMemo(() => normalizePhone(phone), [phone]);
  const trimmedOwnerName = useMemo(() => displayName.trim(), [displayName]);
  const phoneLooksValid = PHONE_REGEX.test(normalizedPhone);
  const phoneHasLocalDigits = normalizedPhone.length > 4;
  const registerNameValid = !isRegister || (trimmedOwnerName.length >= OWNER_NAME_MIN && trimmedOwnerName.length <= OWNER_NAME_MAX);
  const canSendOtp = phoneLooksValid && registerNameValid;
  const otpCode = otpDigits.join("");
  const canVerify = otpCode.length === OTP_LENGTH && otpDigits.every((d) => /^\d$/.test(d));
  const isSendingCooldown = cooldown > 0;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const nextPathRaw = params.get("next");
    setNextPath(normalizeNextPath(nextPathRaw));
    setTransferToken(readTransferTokenFromSearch(window.location.search));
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
      const transferResult = await tryAcceptMenuTransfer(transferToken, authUser);
      let destination = resolvePostLoginPath(authUser?.role, nextPath, {
        isMallCashier: isMallCashierUser,
        restaurantAppSurface,
      });
      if (!restaurantAppSurface && transferResult.ok && transferResult.data?.menu_id) {
        destination = "/dashboard/menu";
      }
      router.replace(destination);
    })();
  }, [nextPath, router, transferToken, restaurantAppSurface]);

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

  useEffect(() => {
    if (!showPhoneAuth || step !== "phone") return undefined;
    const timer = window.setTimeout(() => {
      if (isRegister) {
        document.getElementById(nameInputId)?.focus();
      } else {
        document.getElementById(phoneInputId)?.focus();
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [showPhoneAuth, step, isRegister, nameInputId, phoneInputId]);

  function startCooldown(seconds) {
    const total = Math.max(1, Math.ceil(Number(seconds) || 60));
    setCooldownTotal(total);
    setCooldown(total);
  }

  useEffect(() => {
    if (step !== "otp" || !canVerify || loadingVerify) return;
    const code = otpDigits.join("");
    if (code === autoVerifyCodeRef.current) return;
    autoVerifyCodeRef.current = code;
    verifyOtp({ preventDefault: () => {} });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- auto-submit when 6 digits entered
  }, [otpDigits, step, canVerify, loadingVerify]);

  function phoneInputBorderClass() {
    if (fieldErrors.phone) return "border-red-300 focus:border-red-400 focus:ring-red-200";
    if (phoneTouched && phoneHasLocalDigits && phoneLooksValid) {
      return "border-emerald-300 focus:border-emerald-400 focus:ring-emerald-200";
    }
    if (phoneTouched && phoneHasLocalDigits && !phoneLooksValid) {
      return "border-red-300 focus:border-red-400 focus:ring-red-200";
    }
    return "border-zinc-200 focus:border-brand focus:ring-brand/20";
  }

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
      startCooldown(60);
      setStep("otp");
      setShowPhoneAuth(true);
      autoVerifyCodeRef.current = "";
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
          startCooldown(retrySeconds);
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
      const referralCode = readReferralCodeFromCookie();
      if (referralCode) verifyBody.referral_code = referralCode;

      const json = await api.post("/auth/verify-otp", verifyBody, { skipAuth: true });

      const token = json?.data?.token;
      const user = json?.data?.user || null;
      if (!token) throw new Error(t("auth.otp.verifyFail"));

      const targetPath = await completeAuthLogin({
        token,
        user,
        nextPath,
        transferToken,
        setFromApiUser,
        setAuthOnboardingCompletedFor,
        restaurantAppSurface,
      });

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
      autoVerifyCodeRef.current = "";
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

  function otpInputClass(digit, index) {
    if (fieldErrors.code) {
      return "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-200";
    }
    if (/^\d$/.test(digit)) {
      return "border-brand bg-brand/5 text-zinc-900 focus:border-brand focus:ring-brand/20";
    }
    if (index === otpDigits.findIndex((d) => !/^\d$/.test(d))) {
      return "border-brand/40 bg-white focus:border-brand focus:ring-brand/20";
    }
    return "border-zinc-200 bg-white focus:border-brand focus:ring-brand/20";
  }

  function AuthOrDivider() {
    return (
      <div className="relative py-1" aria-hidden="true">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {t("auth.google.orDivider")}
          </span>
        </div>
      </div>
    );
  }

  function AuthStepIndicator() {
    const phoneActive = step === "phone";
    const codeActive = step === "otp";
    const phoneDone = step === "otp";

    return (
      <div className="flex items-center gap-3 select-none" aria-label={t("auth.step.phone")}>
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
              phoneActive ? "bg-brand text-white" : phoneDone ? "bg-brand/15 text-brand" : "bg-zinc-100 text-zinc-400"
            }`}
          >
            {phoneDone ? "✓" : "1"}
          </span>
          <span className={`text-xs font-semibold truncate ${phoneActive || phoneDone ? "text-zinc-800" : "text-zinc-400"}`}>
            {t("auth.step.phone")}
          </span>
        </div>
        <div className={`h-px flex-1 min-w-[1rem] transition ${phoneDone ? "bg-brand/40" : "bg-zinc-200"}`} />
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
              codeActive ? "bg-brand text-white" : "bg-zinc-100 text-zinc-400"
            }`}
          >
            2
          </span>
          <span className={`text-xs font-semibold truncate ${codeActive ? "text-zinc-800" : "text-zinc-400"}`}>
            {t("auth.step.code")}
          </span>
        </div>
      </div>
    );
  }

  function TrustBadges() {
    if (!isRegister) return null;
    return (
      <ul className="flex flex-wrap gap-2 rounded-xl border border-zinc-100 bg-zinc-50/80 px-3 py-2.5 text-xs text-zinc-600">
        <li className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 shadow-sm">
          <span className="text-emerald-600" aria-hidden="true">✓</span>
          {t("auth.trust.trial")}
        </li>
        <li className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 shadow-sm">
          <span className="text-emerald-600" aria-hidden="true">✓</span>
          {t("auth.trust.noCard")}
        </li>
        <li className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 shadow-sm">
          <span className="text-emerald-600" aria-hidden="true">✓</span>
          {t("auth.trust.quickSetup")}
        </li>
      </ul>
    );
  }

  function RegisterTermsNotice() {
    if (!isRegister || showPhoneAuth || step === "otp") return null;
    return (
      <p className="text-center text-[11px] leading-relaxed text-zinc-400">
        {t("auth.register.termsPrefix")}{" "}
        <Link href="/terms" className="font-medium text-zinc-500 underline decoration-zinc-300 underline-offset-2 hover:text-brand">
          {t("auth.register.termsLink")}
        </Link>{" "}
        {t("auth.register.termsAnd")}{" "}
        <Link href="/privacy" className="font-medium text-zinc-500 underline decoration-zinc-300 underline-offset-2 hover:text-brand">
          {t("auth.register.privacyLink")}
        </Link>
      </p>
    );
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
            {isRegister ? t("auth.register.title") : t("auth.login.title")}
          </h1>
          <p className="text-sm leading-relaxed text-zinc-500">
            {isRegister ? t("auth.register.sub") : t("auth.login.sub")}
          </p>
        </div>
      </div>

      {step === "phone" && !showPhoneAuth ? (
        <div className="space-y-4 animate-in fade-in duration-300">
          <GoogleAuthButton
            nextPath={nextPath}
            transferToken={transferToken}
            onError={setError}
            disabled={loadingSend || loadingVerify}
            restaurantAppSurface={restaurantAppSurface}
          />
          <TrustBadges />
          <AuthOrDivider />
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                setShowPhoneAuth(true);
                setError("");
                setFieldErrors({ phone: "", code: "", name: "" });
              }}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-brand hover:decoration-brand/40"
            >
              {isRegister ? t("auth.phone.usePhoneRegister") : t("auth.phone.usePhoneLogin")}
            </button>
          </div>
          <RegisterTermsNotice />
        </div>
      ) : null}

      {(showPhoneAuth || step === "otp") ? (
        <div className="space-y-4 border-t border-zinc-100 pt-4 animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none">
          {step === "phone" ? (
            <button
              type="button"
              onClick={() => {
                setShowPhoneAuth(false);
                setPhoneTouched(false);
                setFieldErrors({ phone: "", code: "", name: "" });
                setError("");
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition hover:text-zinc-800"
            >
              <span className={dir === "rtl" ? "rotate-180" : ""}>←</span>
              {t("auth.phone.backToGoogle")}
            </button>
          ) : null}
          <AuthStepIndicator />
        </div>
      ) : null}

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
      {step === "phone" && showPhoneAuth ? (
        <form onSubmit={sendOtp} className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none" noValidate>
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
                onBlur={() => setPhoneTouched(true)}
                className={`w-full h-12 pl-11 pr-4 rounded-xl border bg-white text-zinc-900 placeholder-zinc-400 text-sm focus:ring-2 outline-none transition shadow-sm font-mono text-left ${phoneInputBorderClass()}`}
                placeholder="770 123 4567"
              />
            </div>
            <p className="mt-1.5 text-xs text-zinc-500">{t("auth.phone.deliveryHint")}</p>
            {!phoneLooksValid && phoneTouched && phoneHasLocalDigits ? (
              <p className="mt-1 text-xs text-red-600 font-medium">{t("auth.otp.invalidPhone")}</p>
            ) : null}
            {!phoneHasLocalDigits && phoneTouched ? (
              <p className="mt-1 text-xs text-amber-700 font-medium">{t("auth.phone.enterDigitsHint")}</p>
            ) : null}
            {fieldErrors.phone ? <p className="mt-1.5 text-xs text-red-600 font-medium">{fieldErrors.phone}</p> : null}
          </div>

          {isSendingCooldown ? (
            <div className="space-y-2 rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200">
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-1000 ease-linear motion-reduce:transition-none"
                  style={{ width: `${Math.max(0, Math.min(100, (cooldown / cooldownTotal) * 100))}%` }}
                />
              </div>
              <p className="text-center text-xs text-zinc-500 font-medium">
                {t("auth.otp.resendIn", { seconds: cooldown })}
              </p>
            </div>
          ) : null}

          <Button
            type="submit"
            size="lg"
            className="w-full h-12 rounded-xl bg-brand text-white font-semibold shadow-md shadow-brand/20 hover:bg-brand/95 transition duration-300 flex items-center justify-center gap-2"
            loading={loadingSend}
            disabled={loadingSend || isSendingCooldown || !canSendOtp}
          >
            {loadingSend
              ? t("auth.otp.sending")
              : isSendingCooldown
                ? t("auth.otp.resendIn", { seconds: cooldown })
                : t("common.continue")}
          </Button>
          {!canSendOtp && !loadingSend && !isSendingCooldown ? (
            <p className="text-center text-xs text-zinc-500">
              {!phoneLooksValid
                ? t("auth.phone.enterDigitsHint")
                : isRegister
                  ? t("auth.register.ownerNameRequired")
                  : ""}
            </p>
          ) : null}
        </form>
      ) : step === "otp" ? (
        <form onSubmit={verifyOtp} className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none" noValidate>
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
                  autoComplete={idx === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  aria-label={`${t("auth.step.code")} ${idx + 1}`}
                  className={`h-12 sm:h-14 min-w-0 rounded-xl border text-center text-xl font-bold outline-none transition shadow-sm ${otpInputClass(digit, idx)}`}
                />
              ))}
            </div>
            {loadingVerify ? (
              <p className="text-xs text-zinc-500 text-center animate-pulse motion-reduce:animate-none">{t("auth.otp.verifying")}</p>
            ) : null}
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
                setShowPhoneAuth(true);
                setOtpDigits(Array.from({ length: OTP_LENGTH }, () => ""));
                setFieldErrors({ phone: "", code: "", name: "" });
                setError("");
                autoVerifyCodeRef.current = "";
              }}
              className="flex-1 h-12 rounded-xl text-zinc-600 hover:bg-zinc-50 font-medium transition duration-300"
            >
              {t("auth.otp.changePhone")}
            </Button>
          </div>
          {isSendingCooldown ? (
            <div className="h-1 overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-brand/70 transition-[width] duration-1000 ease-linear motion-reduce:transition-none"
                style={{ width: `${Math.max(0, Math.min(100, (cooldown / cooldownTotal) * 100))}%` }}
              />
            </div>
          ) : null}
          <p aria-live="polite" className="text-xs text-zinc-500 text-center mt-2">
            {isSendingCooldown ? (
              <>
                {t("auth.otp.resendIn", { seconds: cooldown })}
                <span className="sr-only"> — {Math.round((cooldown / cooldownTotal) * 100)}%</span>
              </>
            ) : (
              t("auth.otp.resendReady")
            )}
          </p>
        </form>
      ) : null}

      {/* Switch mode link — hidden inside restaurant native app */}
      {!restaurantAppSurface ? (
        <div className="pt-4 border-t border-zinc-100 text-sm text-zinc-500 text-center">
          {isRegister ? t("auth.register.hasAccount") : t("auth.login.noAccount")}{" "}
          <Link
            href={isRegister ? "/auth/login" : "/auth/register"}
            className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 transition hover:decoration-brand"
          >
            {isRegister ? t("login.submit") : t("login.switchRegister")}
          </Link>
        </div>
      ) : (
        <p className="pt-4 border-t border-zinc-100 text-center text-xs text-zinc-500">
          هذا التطبيق لمالكي المطاعم والكاشير. للتسجيل الجديد استخدم موقع طاولة على المتصفح.
        </p>
      )}
    </div>
  );
}
