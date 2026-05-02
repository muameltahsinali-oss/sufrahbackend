"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../lib/api";
import { ApiError } from "../../../lib/api/errors";
import { resetUnauthorizedHandled } from "../../../lib/api/handleUnauthorized";
import { isAuthenticated } from "../../../lib/auth";
import { setAuthUser } from "../../../lib/authSession";
import { LanguageToggle } from "../../../components/ui/LanguageToggle";
import { useI18n } from "../../../lib/i18n/useI18n";

export default function AuthLoginPage() {
  const router = useRouter();
  const { t, dir, isAr } = useI18n();
  const errId = useId();
  const emailHelpId = useId();
  const emailErrId = useId();
  const passwordErrId = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({ email: "", password: "" });
  const [nextPath, setNextPath] = useState("/dashboard");
  const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  useEffect(() => {
    if (typeof window === "undefined") return;
    const nextPathRaw = new URLSearchParams(window.location.search).get("next") || "/dashboard";
    setNextPath(nextPathRaw.startsWith("/dashboard") ? nextPathRaw : "/dashboard");
  }, []);

  useEffect(() => {
    if (!isAuthenticated()) return;
    router.replace(nextPath);
  }, [nextPath, router]);

  async function onSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setFieldErrors({ email: "", password: "" });
    if (!email.trim() || !password) {
      setError(t("login.err.requiredLogin"));
      return;
    }
    if (!emailLooksValid) {
      setFieldErrors((prev) => ({ ...prev, email: t("login.err.invalidEmail") }));
      return;
    }
    setLoading(true);
    try {
      const json = await api.post("/auth/login", { email: email.trim().toLowerCase(), password }, { skipAuth: true });
      const token = json?.data?.token;
      const user = json?.data?.user || null;
      if (!token) throw new Error(t("auth.login.fail"));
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
            email: Array.isArray(errors.email) ? String(errors.email[0] || "") : "",
            password: Array.isArray(errors.password) ? String(errors.password[0] || "") : "",
          });
        }
        if (err.status === 422) {
          setError(t("login.err.invalidCredentials"));
          return;
        }
      }
      setError(err?.message || t("auth.login.fail"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8" dir={dir}>
      <div className="grid w-full gap-6 lg:grid-cols-2">
        <div className="hidden rounded-2xl border border-zinc-200 bg-white p-8 lg:block">
          <div className="text-sm font-semibold text-zinc-600">{t("landing.badge")}</div>
          <h1 className="mt-3 text-4xl font-semibold leading-tight text-zinc-900">{t("auth.login.welcome")}</h1>
          <p className="mt-4 max-w-md text-zinc-600">{t("auth.login.hero")}</p>
          <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-xs text-zinc-600">{isAr ? "نظرة سريعة" : "Quick preview"}</p>
            <div className="mt-3 grid gap-2">
              <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm">
                <span className="text-zinc-700">{isAr ? "طلبات اليوم" : "Today orders"}</span>
                <span className="font-semibold text-zinc-900">24</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm">
                <span className="text-zinc-700">{isAr ? "آخر تحديث" : "Last update"}</span>
                <span className="text-zinc-600">{isAr ? "الآن" : "just now"}</span>
              </div>
            </div>
            <div className="mt-3 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm">
              <p className="text-zinc-600">{isAr ? "حالة الجلسة" : "Session state"}</p>
              <div className="mt-1 flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${emailLooksValid ? "bg-emerald-500" : "bg-zinc-300"}`} />
                <span className="text-zinc-700">
                  {emailLooksValid ? (isAr ? "جاهز لتسجيل الدخول" : "Ready to sign in") : (isAr ? "بانتظار إدخال بريد صالح" : "Waiting for valid email")}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 flex justify-end">
            <LanguageToggle />
          </div>
          <h2 className="text-2xl font-semibold text-zinc-900">{t("auth.login.title")}</h2>
          <p className="mt-1 text-sm text-zinc-600">{t("auth.login.sub")}</p>

          {error ? (
            <div id={errId} role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700">{t("login.email")}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                aria-invalid={fieldErrors.email ? "true" : "false"}
                aria-describedby={fieldErrors.email ? emailErrId : emailHelpId}
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
                placeholder={t("auth.placeholder.email")}
              />
              <p id={emailHelpId} className="mt-1 text-[11px] text-zinc-600">
                {email ? (emailLooksValid ? (isAr ? "صيغة البريد صحيحة" : "Email format looks good") : (isAr ? "تحقق من صيغة البريد" : "Please check email format")) : " "}
              </p>
              {fieldErrors.email ? <p id={emailErrId} className="mt-1 text-[11px] text-red-600">{fieldErrors.email}</p> : null}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700">{t("login.password")}</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  aria-invalid={fieldErrors.password ? "true" : "false"}
                  aria-describedby={fieldErrors.password ? passwordErrId : undefined}
                  className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 pr-24 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-2 my-auto h-8 rounded-md border border-zinc-200 px-2 text-xs text-zinc-600 transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
                >
                  {showPassword ? (isAr ? "إخفاء" : "Hide") : (isAr ? "إظهار" : "Show")}
                </button>
              </div>
              {fieldErrors.password ? <p id={passwordErrId} className="mt-1 text-[11px] text-red-600">{fieldErrors.password}</p> : null}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white transition hover:scale-[1.01] hover:bg-zinc-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
            >
              {loading ? t("login.loading") : t("login.submit")}
            </button>
          </form>
          <div className="mt-4 text-sm text-zinc-600">
            {t("auth.login.noAccount")}{" "}
            <Link href="/auth/register" className="font-semibold text-zinc-900 underline">
              {t("login.switchRegister")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
