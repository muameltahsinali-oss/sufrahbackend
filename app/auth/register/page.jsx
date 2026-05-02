"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../lib/api";
import { ApiError } from "../../../lib/api/errors";
import { resetUnauthorizedHandled } from "../../../lib/api/handleUnauthorized";
import { isAuthenticated } from "../../../lib/auth";
import { setAuthUser } from "../../../lib/authSession";
import { LanguageToggle } from "../../../components/ui/LanguageToggle";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function AuthRegisterPage() {
  const router = useRouter();
  const { t, dir, isAr } = useI18n();
  const errId = useId();
  const [fieldErrors, setFieldErrors] = useState({ name: "", email: "", password: "", confirm: "" });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [stepVisible, setStepVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shakeForm, setShakeForm] = useState(false);
  const [nextPath, setNextPath] = useState("/dashboard");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const nextPathRaw = new URLSearchParams(window.location.search).get("next") || "/dashboard";
    setNextPath(nextPathRaw.startsWith("/dashboard") ? nextPathRaw : "/dashboard");
  }, []);

  useEffect(() => {
    if (!isAuthenticated()) return;
    router.replace(nextPath);
  }, [nextPath, router]);

  const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const nameValid = name.trim().length > 1;
  const passwordValid = password.length >= 8;
  const confirmValid = confirm.length > 0 && confirm === password;
  const progress = Math.round(((step - 1) / 3) * 100);
  const canContinue = (step === 1 && nameValid) || (step === 2 && emailLooksValid) || (step === 3 && passwordValid && confirmValid);

  const steps = useMemo(
    () => [
      { title: isAr ? "اسمك شنو؟" : "What's your name?", hint: isAr ? "نستخدمه لتجهيز حسابك." : "We use it to personalize your account." },
      { title: isAr ? "شنو بريدك الإلكتروني؟" : "What's your email?", hint: isAr ? "هذا البريد راح تستخدمه للدخول." : "You'll use this email to sign in." },
      { title: isAr ? "خلينا نأمّن حسابك" : "Let's secure your account", hint: isAr ? "اختر كلمة مرور قوية." : "Choose a strong password." },
    ],
    [isAr],
  );

  function goToStep(nextStep) {
    setStepVisible(false);
    window.setTimeout(() => {
      setStep(nextStep);
      setStepVisible(true);
      setError("");
    }, 180);
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setFieldErrors({ name: "", email: "", password: "", confirm: "" });

    if (step === 1) {
      if (!nameValid) {
        setFieldErrors((prev) => ({ ...prev, name: isAr ? "اكتب اسم واضح." : "Please enter your name." }));
        return;
      }
      return goToStep(2);
    }

    if (step === 2) {
      if (!emailLooksValid) {
        setFieldErrors((prev) => ({ ...prev, email: t("login.err.invalidEmail") }));
        return;
      }
      return goToStep(3);
    }

    if (!password || !confirm) {
      setError(t("auth.register.required"));
      return;
    }
    if (!passwordValid) {
      setFieldErrors((prev) => ({ ...prev, password: t("login.err.shortPassword") }));
      return;
    }
    if (!confirmValid) {
      setFieldErrors((prev) => ({ ...prev, confirm: t("auth.register.passwordMismatch") }));
      return;
    }

    setLoading(true);
    try {
      const json = await api.post(
        "/auth/register",
        { name: name.trim(), email: email.trim().toLowerCase(), password, password_confirmation: confirm },
        { skipAuth: true },
      );
      const token = json?.data?.token;
      const user = json?.data?.user || null;
      if (!token) throw new Error(t("auth.register.fail"));
      window.localStorage.setItem("safrah_api_token_v1", token);
      resetUnauthorizedHandled();
      setAuthUser(user);
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        const errors = err?.payload?.errors;
        if (errors && typeof errors === "object") {
          setFieldErrors({
            name: Array.isArray(errors.name) ? String(errors.name[0] || "") : "",
            email: Array.isArray(errors.email) ? String(errors.email[0] || "") : "",
            password: Array.isArray(errors.password) ? String(errors.password[0] || "") : "",
            confirm: Array.isArray(errors.password_confirmation) ? String(errors.password_confirmation[0] || "") : "",
          });
        }
      }
      setError(err?.message || t("auth.register.fail"));
      setShakeForm(true);
      window.setTimeout(() => setShakeForm(false), 300);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8" dir={dir}>
      <div className="grid w-full items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className={`rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 ${shakeForm ? "form-shake" : ""}`}>
          <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-medium text-zinc-600">{isAr ? `الخطوة ${step} من 3` : `Step ${step} of 3`}</p>
            <LanguageToggle />
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-200">
            <div className="h-1.5 rounded-full bg-emerald-600 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>

          {error ? (
            <div id={errId} role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <form onSubmit={onSubmit} className="mt-8" noValidate>
            <div
              className={`transition-all duration-400 ${
                stepVisible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
              }`}
            >
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">{steps[step - 1].title}</h1>
              <p className="mt-2 text-sm text-zinc-600">{steps[step - 1].hint}</p>

              <div className="mt-8 space-y-3">
                {step === 1 ? (
                  <input
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && canContinue && !loading) onSubmit(e);
                    }}
                    placeholder={t("auth.placeholder.name")}
                    className="h-13 w-full rounded-2xl border border-zinc-300 bg-white px-4 text-base text-zinc-900 outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
                  />
                ) : null}
                {step === 1 && fieldErrors.name ? <p className="text-xs text-red-600">{fieldErrors.name}</p> : null}

                {step === 2 ? (
                  <input
                    autoFocus
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && canContinue && !loading) onSubmit(e);
                    }}
                    placeholder={t("auth.placeholder.email")}
                    className="h-13 w-full rounded-2xl border border-zinc-300 bg-white px-4 text-base text-zinc-900 outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
                  />
                ) : null}
                {step === 2 && fieldErrors.email ? <p className="text-xs text-red-600">{fieldErrors.email}</p> : null}

                {step === 3 ? (
                  <>
                    <div className="relative">
                      <input
                        autoFocus
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t("login.password")}
                        className="h-13 w-full rounded-2xl border border-zinc-300 bg-white px-4 pr-24 text-base text-zinc-900 outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute inset-y-0 right-2 my-auto h-8 rounded-md border border-zinc-200 px-2 text-xs text-zinc-600 transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
                      >
                        {showPassword ? (isAr ? "إخفاء" : "Hide") : (isAr ? "إظهار" : "Show")}
                      </button>
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder={t("auth.register.confirmPassword")}
                      className="h-13 w-full rounded-2xl border border-zinc-300 bg-white px-4 text-base text-zinc-900 outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
                    />
                  </>
                ) : null}
                {step === 3 && fieldErrors.password ? <p className="text-xs text-red-600">{fieldErrors.password}</p> : null}
                {step === 3 && fieldErrors.confirm ? <p className="text-xs text-red-600">{fieldErrors.confirm}</p> : null}
              </div>
            </div>

            <button
              type="submit"
              disabled={!canContinue || loading}
              className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:scale-[1.01] hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  {t("login.loadingRegister")}
                </span>
              ) : step < 3 ? (isAr ? "متابعة" : "Continue") : t("login.submitRegister")}
            </button>
          </form>

          <div className="mt-4 text-sm text-zinc-600">
            {t("auth.register.hasAccount")}{" "}
            <Link href="/auth/login" className="font-semibold text-zinc-900 underline">
              {t("login.submit")}
            </Link>
          </div>
        </section>

        <aside className="hidden rounded-2xl border border-zinc-200 bg-white p-6 lg:block">
          <p className="text-sm font-semibold text-zinc-600">{isAr ? "رحلة الانضمام" : "Onboarding flow"}</p>
          <div className="mt-4 space-y-2">
            {(isAr ? ["حسابك", "بريدك", "تأمين الحساب"] : ["Your name", "Your email", "Secure account"]).map((label, idx) => {
              const done = step > idx + 1;
              const active = step === idx + 1;
              const canJump = idx + 1 < step && !loading;
              return (
                <button
                  type="button"
                  key={label}
                  onClick={() => {
                    if (canJump) goToStep(idx + 1);
                  }}
                  className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-all duration-300 ${
                    done ? "border-emerald-300 bg-emerald-50/40" : active ? "border-zinc-400 bg-zinc-50" : "border-zinc-200 bg-white"
                  } ${canJump ? "cursor-pointer hover:border-zinc-400" : "cursor-default"}`}
                  aria-disabled={!canJump}
                >
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${done ? "bg-emerald-600 text-white" : "bg-zinc-200 text-zinc-600"}`}>
                    {done ? "✓" : idx + 1}
                  </span>
                  <span className="text-sm text-zinc-700">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <p className="text-[11px] text-zinc-600">{isAr ? "معاينة مباشرة" : "Live preview"}</p>
            <p className="mt-1 text-sm font-medium text-zinc-800">
              {isAr ? "مرحباً" : "Welcome"}, {name.trim() || (isAr ? "صاحب المطعم" : "Restaurant owner")}
            </p>
            <p className="mt-1 text-[11px] text-zinc-600">
              {isAr ? "المسار المقترح: /" : "Suggested slug: /"}
              {(name.trim() || "new-menu").toLowerCase().replace(/\s+/g, "-")}
            </p>
          </div>
        </aside>
      </div>
      <style jsx>{`
        .form-shake {
          animation: form-shake 0.28s ease-in-out;
        }
        @keyframes form-shake {
          0% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          50% { transform: translateX(4px); }
          75% { transform: translateX(-2px); }
          100% { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
