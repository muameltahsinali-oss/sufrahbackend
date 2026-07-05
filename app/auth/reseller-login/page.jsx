"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "../../../lib/api";
import { ApiError } from "../../../lib/api/errors";
import { resetUnauthorizedHandled } from "../../../lib/api/handleUnauthorized";
import { setToken } from "../../../lib/auth";
import { setAuthUser } from "../../../lib/authSession";
import { completeAuthLogin, normalizeNextPath } from "../../../lib/auth/postLogin";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { useI18n } from "../../../lib/i18n/useI18n";

function ResellerLoginCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const nextPath = useMemo(() => normalizeNextPath(searchParams.get("next") || "/reseller"), [searchParams]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const json = await api.post("/auth/login", { email: email.trim().toLowerCase(), password }, { skipAuth: true });
      const token = json?.data?.token;
      const user = json?.data?.user || null;
      if (!token || user?.role !== "reseller") throw new Error(t("login.err.invalidCredentials"));

      const target = await completeAuthLogin({
        token,
        user,
        nextPath,
        setFromApiUser: () => {},
        setAuthOnboardingCompletedFor: () => {},
      });
      resetUnauthorizedHandled();
      router.replace(target.startsWith("/reseller") ? target : "/reseller");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("login.err.invalidCredentials"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold text-zinc-900">{t("reseller.login.title")}</h1>
          <p className="mt-1 text-sm text-zinc-600">{t("reseller.login.hint")}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-3" noValidate>
            <FloatingInput id="reseller-email" type="email" label={t("login.email")} value={email} onChange={(e) => setEmail(e.target.value)} />
            <FloatingInput id="reseller-password" type="password" label={t("login.password")} value={password} onChange={(e) => setPassword(e.target.value)} />
            {error ? <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
            <Button type="submit" size="lg" className="w-full" loading={loading} disabled={loading || !email.trim() || !password}>{t("login.submit")}</Button>
          </form>
          <div className="mt-4 text-sm text-zinc-600">
            <Link href="/auth/reseller-register" className="font-semibold text-brand underline">{t("reseller.login.registerLink")}</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ResellerLoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-paper px-4 py-8">
      <Suspense fallback={null}>
        <ResellerLoginCard />
      </Suspense>
    </div>
  );
}
