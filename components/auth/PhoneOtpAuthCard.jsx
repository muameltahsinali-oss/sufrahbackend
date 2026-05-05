"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { ApiError } from "../../lib/api/errors";
import { resetUnauthorizedHandled } from "../../lib/api/handleUnauthorized";
import { isAuthenticated, setToken } from "../../lib/auth";
import { setAuthUser } from "../../lib/authSession";
import { LanguageToggle } from "../ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";

const OTP_LENGTH = 6;
const PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;

function normalizePhone(value) {
  const cleaned = String(value || "").trim().replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
}

export default function PhoneOtpAuthCard({ mode = "login" }) {
  const router = useRouter();
  const { t, dir } = useI18n();
  const errId = useId();
  const otpRefs = useRef([]);
  const isRegister = mode === "register";

  const [phone, setPhone] = useState("");
  const [otpDigits, setOtpDigits] = useState(Array.from({ length: OTP_LENGTH }, () => ""));
  const [step, setStep] = useState("phone");
  const [loadingSend, setLoadingSend] = useState(false);
  const [loadingVerify, setLoadingVerify] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({ phone: "", code: "" });
  const [nextPath, setNextPath] = useState("/dashboard");
  const [cooldown, setCooldown] = useState(0);
  const [verifiedPhone, setVerifiedPhone] = useState("");

  const normalizedPhone = useMemo(() => normalizePhone(phone), [phone]);
  const phoneLooksValid = PHONE_REGEX.test(normalizedPhone);
  const otpCode = otpDigits.join("");
  const canVerify = otpCode.length === OTP_LENGTH && otpDigits.every((d) => /^\d$/.test(d));

  useEffect(() => {
    if (typeof window === "undefined") return;
    const nextPathRaw = new URLSearchParams(window.location.search).get("next") || "/dashboard";
    setNextPath(nextPathRaw.startsWith("/dashboard") ? nextPathRaw : "/dashboard");
  }, []);

  useEffect(() => {
    if (!isAuthenticated()) return;
    router.replace(nextPath);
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

  async function sendOtp(e) {
    if (e?.preventDefault) e.preventDefault();
    if (loadingSend) return;
    setError("");
    setFieldErrors({ phone: "", code: "" });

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
          });
        }
        if (err.status === 429) {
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
    setFieldErrors((prev) => ({ ...prev, code: "" }));

    if (!canVerify) {
      setFieldErrors((prev) => ({ ...prev, code: t("auth.otp.requiredCode") }));
      return;
    }

    setLoadingVerify(true);
    try {
      const json = await api.post(
        "/auth/verify-otp",
        { phone: verifiedPhone || normalizedPhone, code: otpCode },
        { skipAuth: true },
      );

      const token = json?.data?.token;
      const user = json?.data?.user || null;
      if (!token) throw new Error(t("auth.otp.verifyFail"));
      setToken(token);
      resetUnauthorizedHandled();
      setAuthUser(user);
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        const errors = err?.payload?.errors;
        if (errors && typeof errors === "object") {
          setFieldErrors((prev) => ({
            ...prev,
            code: Array.isArray(errors.code) ? String(errors.code[0] || "") : "",
            phone: Array.isArray(errors.phone) ? String(errors.phone[0] || "") : prev.phone,
          }));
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
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl items-center px-4 py-8 sm:px-6 lg:px-8" dir={dir}>
      <div className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900">
              {isRegister ? t("auth.otp.registerTitle") : t("auth.otp.loginTitle")}
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              {isRegister ? t("auth.otp.registerSub") : t("auth.otp.loginSub")}
            </p>
          </div>
          <LanguageToggle />
        </div>

        {error ? (
          <div id={errId} role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {step === "phone" ? (
          <form onSubmit={sendOtp} className="space-y-4" noValidate>
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700">{t("auth.otp.phoneLabel")}</label>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t("auth.otp.phonePlaceholder")}
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
              />
              <p className="mt-1 text-[11px] text-zinc-600">{t("auth.otp.phoneHint")}</p>
              {fieldErrors.phone ? <p className="mt-1 text-[11px] text-red-600">{fieldErrors.phone}</p> : null}
            </div>
            <button
              type="submit"
              disabled={loadingSend}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:scale-[1.01] hover:bg-zinc-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
            >
              {loadingSend ? t("auth.otp.sending") : t("auth.otp.sendButton")}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="space-y-4" noValidate>
            <div>
              <p className="mb-2 text-sm text-zinc-700">
                {t("auth.otp.sentTo")} <span className="font-semibold text-zinc-900">{verifiedPhone || normalizedPhone}</span>
              </p>
              <div className="flex items-center gap-2">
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
                    className="h-12 w-11 rounded-xl border border-zinc-300 text-center text-lg font-semibold text-zinc-900 outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
                  />
                ))}
              </div>
              {fieldErrors.code ? <p className="mt-1 text-[11px] text-red-600">{fieldErrors.code}</p> : null}
            </div>

            <button
              type="submit"
              disabled={loadingVerify}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:scale-[1.01] hover:bg-zinc-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
            >
              {loadingVerify ? t("auth.otp.verifying") : t("auth.otp.verifyButton")}
            </button>

            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={sendOtp}
                disabled={loadingSend || cooldown > 0}
                className="font-semibold text-zinc-900 underline disabled:cursor-not-allowed disabled:text-zinc-400"
              >
                {t("auth.otp.resend")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setOtpDigits(Array.from({ length: OTP_LENGTH }, () => ""));
                  setFieldErrors({ phone: "", code: "" });
                  setError("");
                }}
                className="text-zinc-600 underline"
              >
                {t("auth.otp.changePhone")}
              </button>
            </div>
            {cooldown > 0 ? <p className="text-xs text-zinc-500">{t("auth.otp.resendIn").replace("{seconds}", String(cooldown))}</p> : null}
          </form>
        )}

        <div className="mt-5 text-sm text-zinc-600">
          {isRegister ? t("auth.register.hasAccount") : t("auth.login.noAccount")}{" "}
          <Link href={isRegister ? "/auth/login" : "/auth/register"} className="font-semibold text-zinc-900 underline">
            {isRegister ? t("login.submit") : t("login.switchRegister")}
          </Link>
        </div>
      </div>
    </div>
  );
}
