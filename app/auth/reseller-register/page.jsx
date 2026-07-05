"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { resellerApi } from "../../../features/reseller/reseller.api";
import { Button } from "../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { FloatingInput } from "../../../components/ui/FloatingInput";
import { useI18n } from "../../../lib/i18n/useI18n";

const PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;

export default function ResellerRegisterPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    payout_method: "",
    application_notes: "",
  });

  async function onSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      await resellerApi.register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone.trim(),
        payout_method: form.payout_method.trim() || undefined,
        application_notes: form.application_notes.trim() || undefined,
      });
      setDone(true);
    } catch (e) {
      setError(e?.message || t("reseller.register.error"));
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper px-4 py-8">
        <Card className="w-full max-w-md">
          <CardHeader>
            <h1 className="text-xl font-semibold">{t("reseller.register.doneTitle")}</h1>
            <p className="mt-2 text-sm text-graphite">{t("reseller.register.doneBody")}</p>
          </CardHeader>
          <CardContent>
            <Button href="/auth/reseller-login" className="w-full">{t("reseller.login.title")}</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-paper px-4 py-8">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <h1 className="text-2xl font-semibold text-ink">{t("reseller.register.title")}</h1>
          <p className="mt-1 text-sm text-graphite">{t("reseller.register.subtitle")}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-3">
            <FloatingInput id="r-name" label={t("reseller.register.name")} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            <FloatingInput id="r-email" type="email" label={t("login.email")} value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            <FloatingInput id="r-password" type="password" label={t("login.password")} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
            <FloatingInput id="r-phone" label={t("reseller.register.phone")} value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            <FloatingInput id="r-payout" label={t("reseller.register.payout")} value={form.payout_method} onChange={(e) => setForm((f) => ({ ...f, payout_method: e.target.value }))} />
            <FloatingInput id="r-notes" label={t("reseller.register.notes")} value={form.application_notes} onChange={(e) => setForm((f) => ({ ...f, application_notes: e.target.value }))} />
            {error ? <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
            <Button type="submit" className="w-full" loading={loading} disabled={!form.name.trim() || !form.email.trim() || form.password.length < 8 || !PHONE_REGEX.test(form.phone.trim())}>
              {t("reseller.register.submit")}
            </Button>
          </form>
          <p className="mt-4 text-sm text-graphite">
            {t("reseller.register.haveAccount")}{" "}
            <Link href="/auth/reseller-login" className="font-semibold text-brand underline">{t("reseller.login.title")}</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
