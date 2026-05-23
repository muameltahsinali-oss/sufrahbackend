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
import { Card, CardContent, CardHeader } from "../ui/Card";
import { FloatingInput } from "../ui/FloatingInput";
import { LanguageToggle } from "../ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";
import { useUserPlanStore } from "../../store/userPlanStore";
import { useDashboardUxStore } from "../../store/dashboardUxStore";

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
    value.startsWith("/admin") ||
    value.startsWith("/rep") ||
    value.startsWith("/sales")
  ) {
    return value;
  }
  return DEFAULT_DASHBOARD_PATH;
}

function resolvePostLoginPath(userRole, nextPath) {
  const role = String(userRole || "").toLowerCase();
  if (role === "cashier") return "/dashboard/orders";
  if (role === "platform_admin") return nextPath.startsWith("/admin") ? nextPath : "/admin";
  if (role === "sales_manager") {
    if (nextPath.startsWith("/dashboard")) return nextPath;
    return nextPath.startsWith("/sales") ? nextPath : "/sales";
  }
  if (role === "sales_rep") {
    if (nextPath.startsWith("/dashboard")) return nextPath;
    return nextPath.startsWith("/rep") ? nextPath : "/rep";
  }
  return nextPath.startsWith("/dashboard") ? nextPath : DEFAULT_DASHBOARD_PATH;
}

export default function PhoneOtpAuthCard({ mode = "login" }) {
  const router = useRouter();
  const { t, dir } = useI18n();
  const setPlanUser = useUserPlanStore((s) => s.setUser);
  const setAuthOnboardingCompletedFor = useDashboardUxStore((s) => s.setAuthOnboardingCompletedFor);
  const errId = useId();
  const phoneInputId = useId();
  const nameInputId = useId();
  const otpRefs = useRef([]);
  const isRegister = mode === "register";

  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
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
    router.replace(resolvePostLoginPath(authUser?.role, nextPath));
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
      const nextPlanPatch = {
        ...(typeof user?.plan === "string" ? { plan: user.plan } : {}),
        ...(typeof user?.subscription_status === "string"
          ? { subscription_status: user.subscription_status }
          : {}),
      };
      if (Object.keys(nextPlanPatch).length > 0) {
        setPlanUser(nextPlanPatch);
      }
      const userId = user?.id ? String(user.id) : "";
      const role = String(user?.role || "").toLowerCase();
      const eligibleForAuthOnboarding = role === "owner";
      let targetPath = resolvePostLoginPath(user?.role, nextPath);

      if (eligibleForAuthOnboarding && userId) {
        let hasAnyMenus = false;
        try {
          const menusJson = await api.get("/menus");
          hasAnyMenus = Array.isArray(menusJson?.data) && menusJson.data.length > 0;
        } catch {
          // If menus check fails, keep default dashboard route.
        }
        const shouldRouteToAuthOnboarding = !hasAnyMenus;
        setAuthOnboardingCompletedFor(userId, !shouldRouteToAuthOnboarding);
        if (shouldRouteToAuthOnboarding) {
          targetPath = "/auth/onboarding";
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
    <div className="flex w-full flex-1 flex-col justify-center px-4 py-8 sm:px-6 lg:px-10 xl:px-14" dir={dir}>
      <Card className="mx-auto w-full max-w-md border border-brand/15 border-t-4 border-t-brand bg-white/95 shadow-[0_20px_50px_-12px_rgba(220,37,33,0.22),0_0_0_1px_rgba(220,37,33,0.06)] backdrop-blur-sm lg:max-w-lg">
        <CardHeader className="space-y-4 pb-0 sm:px-6 sm:pt-6">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-zinc-900 sm:text-[1.75rem]">
                {isRegister ? t("auth.otp.registerTitle") : t("auth.otp.loginTitle")}
              </h1>
              <p className="text-sm leading-relaxed text-zinc-600">
                {isRegister ? t("auth.otp.registerSub") : t("auth.otp.loginSub")}
              </p>
            </div>
            <LanguageToggle />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div
              className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold transition ${
                step === "phone"
                  ? "border-brand bg-brand text-white shadow-md shadow-brand/25"
                  : "border-brand/20 bg-brand/[0.06] text-zinc-700"
              }`}
            >
              {t("auth.otp.phoneLabel")}
            </div>
            <div
              className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold transition ${
                step === "otp"
                  ? "border-brand bg-brand text-white shadow-md shadow-brand/25"
                  : "border-brand/20 bg-brand/[0.06] text-zinc-700"
              }`}
            >
              {t("auth.otp.verifyButton")}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 sm:px-6 sm:pb-6">
          {error ? (
            <div
              id={errId}
              role="alert"
              className="rounded-xl border border-brand/25 bg-[color-mix(in_srgb,var(--brand-red)_10%,white)] px-4 py-3 text-sm font-medium text-[#7a1512]"
            >
              {error}
            </div>
          ) : null}

          {step === "phone" ? (
            <form onSubmit={sendOtp} className="space-y-4" noValidate>
              {isRegister ? (
                <div>
                  <FloatingInput
                    id={nameInputId}
                    type="text"
                    autoComplete="name"
                    accent="brand"
                    label={t("auth.register.ownerNameLabel")}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full"
                    inputClassName="border-brand/20"
                    placeholder={t("auth.register.ownerNamePlaceholder")}
                  />
                  {fieldErrors.name ? <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p> : null}
                </div>
              ) : null}
              <div>
                <FloatingInput
                  id={phoneInputId}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  accent="brand"
                  label={t("auth.otp.phoneLabel")}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full"
                  inputClassName="border-brand/20"
                  placeholder={t("auth.otp.phonePlaceholder")}
                />
                <p className="mt-1.5 text-xs text-zinc-600">{t("auth.otp.phoneHint")}</p>
                {fieldErrors.phone ? <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p> : null}
              </div>
              {isSendingCooldown ? (
                <p className="text-center text-sm text-zinc-600">{t("auth.otp.resendIn", { seconds: cooldown })}</p>
              ) : null}
              <Button
                type="submit"
                size="lg"
                className="w-full shadow-md shadow-brand/30 hover:brightness-[0.95]"
                loading={loadingSend}
                disabled={loadingSend || isSendingCooldown}
              >
                {loadingSend
                  ? t("auth.otp.sending")
                  : isSendingCooldown
                    ? t("auth.otp.resendIn", { seconds: cooldown })
                    : t("auth.otp.sendButton")}
              </Button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="space-y-4" noValidate>
              <div className="space-y-2">
                <p className="text-sm text-zinc-700">
                  {t("auth.otp.sentTo")}{" "}
                  <span className="font-semibold text-brand">{verifiedPhone || normalizedPhone}</span>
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
                      className="h-12 min-w-0 rounded-xl border-2 border-brand/30 bg-white text-center text-lg font-semibold text-zinc-900 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25 sm:h-14"
                    />
                  ))}
                </div>
                {fieldErrors.code ? <p className="text-xs text-red-600">{fieldErrors.code}</p> : null}
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full shadow-md shadow-brand/30 hover:brightness-[0.95]"
                loading={loadingVerify}
                disabled={loadingVerify || !canVerify}
              >
                {loadingVerify ? t("auth.otp.verifying") : t("auth.otp.verifyButton")}
              </Button>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={sendOtp}
                  disabled={loadingSend || isSendingCooldown}
                  className="w-full border-2 border-brand/25 text-brand hover:border-brand/40 hover:bg-brand/[0.07]"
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
                  className="w-full text-brand hover:bg-brand/[0.06]"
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
            <Link
              href={isRegister ? "/auth/login" : "/auth/register"}
              className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 transition hover:decoration-brand"
            >
              {isRegister ? t("login.submit") : t("login.switchRegister")}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
