"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../lib/api";
import { ApiError } from "../../lib/api/errors";
import { resetUnauthorizedHandled } from "../../lib/api/handleUnauthorized";
import { isAuthenticated, setToken } from "../../lib/auth";
import { setAuthUser } from "../../lib/authSession";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader } from "../ui/Card";
import { FloatingInput } from "../ui/FloatingInput";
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
  const phoneInputId = useId();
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
  const isSendingCooldown = cooldown > 0;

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
    <div className="mx-auto flex min-h-dvh w-full max-w-xl items-center px-4 py-6 sm:px-6 sm:py-10" dir={dir}>
      <Card className="w-full">
        <CardHeader className="space-y-4 pb-0 sm:px-6 sm:pt-6">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-[1.75rem]">
                {isRegister ? t("auth.otp.registerTitle") : t("auth.otp.loginTitle")}
              </h1>
              <p className="text-sm text-zinc-600">{isRegister ? t("auth.otp.registerSub") : t("auth.otp.loginSub")}</p>
            </div>
            <LanguageToggle />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className={`rounded-lg border px-3 py-2 text-xs font-medium ${step === "phone" ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-zinc-50 text-zinc-600"}`}>
              {t("auth.otp.phoneLabel")}
            </div>
            <div className={`rounded-lg border px-3 py-2 text-xs font-medium ${step === "otp" ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-zinc-50 text-zinc-600"}`}>
              {t("auth.otp.verifyButton")}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 sm:px-6 sm:pb-6">
          {error ? (
            <div id={errId} role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          {step === "phone" ? (
            <form onSubmit={sendOtp} className="space-y-4" noValidate>
              <div>
                <FloatingInput
                  id={phoneInputId}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  label={t("auth.otp.phoneLabel")}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full"
                  inputClassName="border-zinc-300"
                  placeholder={t("auth.otp.phonePlaceholder")}
                />
                <p className="mt-1.5 text-xs text-zinc-600">{t("auth.otp.phoneHint")}</p>
                {fieldErrors.phone ? <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p> : null}
              </div>
              <Button type="submit" size="lg" className="w-full" loading={loadingSend} disabled={loadingSend}>
                {loadingSend ? t("auth.otp.sending") : t("auth.otp.sendButton")}
              </Button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="space-y-4" noValidate>
              <div className="space-y-2">
                <p className="text-sm text-zinc-700">
                  {t("auth.otp.sentTo")} <span className="font-semibold text-zinc-900">{verifiedPhone || normalizedPhone}</span>
                </p>
                <div className="grid grid-cols-6 gap-2 sm:gap-3">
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
                      className="h-12 min-w-0 rounded-xl border border-zinc-300 text-center text-lg font-semibold text-zinc-900 outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10 sm:h-14"
                    />
                  ))}
                </div>
                {fieldErrors.code ? <p className="text-xs text-red-600">{fieldErrors.code}</p> : null}
              </div>

              <Button type="submit" size="lg" className="w-full" loading={loadingVerify} disabled={loadingVerify || !canVerify}>
                {loadingVerify ? t("auth.otp.verifying") : t("auth.otp.verifyButton")}
              </Button>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={sendOtp}
                  disabled={loadingSend || isSendingCooldown}
                  className="w-full"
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
                    setFieldErrors({ phone: "", code: "" });
                    setError("");
                  }}
                  className="w-full"
                >
                  {t("auth.otp.changePhone")}
                </Button>
              </div>
              <p aria-live="polite" className="text-xs text-zinc-500">
                {isSendingCooldown ? t("auth.otp.resendIn", { seconds: cooldown }) : t("auth.otp.resendReady")}
              </p>
            </form>
          )}

          <div className="pt-1 text-sm text-zinc-600">
            {isRegister ? t("auth.register.hasAccount") : t("auth.login.noAccount")}{" "}
            <Link href={isRegister ? "/auth/login" : "/auth/register"} className="font-semibold text-zinc-900 underline underline-offset-2">
              {isRegister ? t("login.submit") : t("login.switchRegister")}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
