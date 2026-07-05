"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { resellerApi } from "../../../../../features/reseller/reseller.api";
import { useI18n } from "../../../../../lib/i18n/useI18n";
import { Button } from "../../../../../components/ui/Button";
import { FloatingInput } from "../../../../../components/ui/FloatingInput";
import { Card, CardContent, CardHeader } from "../../../../../components/ui/Card";

const PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;

export default function ResellerTransferPage() {
  const params = useParams();
  const router = useRouter();
  const menuId = Number(params?.id);
  const { t } = useI18n();

  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ name: "", owner_name: "", owner_phone: "", owner_email: "" });

  useEffect(() => {
    if (!menuId) return;
    (async () => {
      setLoading(true);
      try {
        const res = await resellerApi.getMenu(menuId);
        const m = res?.data;
        setMenu(m);
        setForm((f) => ({ ...f, name: m?.name || "" }));
      } catch (e) {
        setError(e?.message || t("reseller.error.load"));
      } finally {
        setLoading(false);
      }
    })();
  }, [menuId, t]);

  async function onTransfer(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await resellerApi.transferMenu(menuId, {
        name: form.name.trim() || undefined,
        owner_name: form.owner_name.trim(),
        owner_phone: form.owner_phone.trim(),
        owner_email: form.owner_email.trim() || undefined,
      });
      setSuccess(res?.message || t("reseller.transfer.pendingSuccess"));
      const refreshed = await resellerApi.getMenu(menuId);
      setMenu(refreshed?.data ?? menu);
    } catch (e) {
      setError(e?.message || t("reseller.transfer.error"));
    } finally {
      setSaving(false);
    }
  }

  async function onResend() {
    setSaving(true);
    setError("");
    try {
      await resellerApi.resendTransfer(menuId);
      setSuccess(t("reseller.transfer.resent"));
    } catch (e) {
      setError(e?.message || t("reseller.transfer.error"));
    } finally {
      setSaving(false);
    }
  }

  async function onCancelPending() {
    if (!window.confirm(t("reseller.transfer.confirmCancel"))) return;
    setSaving(true);
    setError("");
    try {
      await resellerApi.cancelTransfer(menuId);
      router.push(`/reseller/menus/${menuId}/workspace`);
    } catch (e) {
      setError(e?.message || t("reseller.transfer.error"));
    } finally {
      setSaving(false);
    }
  }

  async function onRevert() {
    if (!window.confirm(t("reseller.transfer.confirmRevert"))) return;
    setSaving(true);
    setError("");
    try {
      await resellerApi.revertTransfer(menuId);
      router.push(`/reseller/menus/${menuId}/workspace`);
    } catch (e) {
      setError(e?.message || t("reseller.transfer.error"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-graphite">{t("common.loading")}</p>;
  if (!menu) return <p className="text-sm text-red-700">{t("reseller.menus.notFound")}</p>;

  const isAccepted = menu.transfer_status === "accepted" || (menu.is_transferred && menu.transfer_status !== "pending");
  const isPending = menu.transfer_status === "pending";

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <Link href="/reseller/menus" className="text-sm text-graphite hover:text-ink">{t("reseller.menus.back")}</Link>
        <h1 className="mt-2 text-xl font-semibold text-ink">{t("reseller.transfer.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{menu.name}</p>
      </div>

      {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div> : null}
      {success ? <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{success}</div> : null}

      {isAccepted ? (
        <Card>
          <CardHeader><h2 className="font-semibold">{t("reseller.transfer.alreadyTitle")}</h2></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-graphite">{t("reseller.transfer.alreadyBody")}</p>
            <Button type="button" variant="secondary" loading={saving} onClick={onRevert}>{t("reseller.transfer.revert")}</Button>
          </CardContent>
        </Card>
      ) : isPending ? (
        <Card>
          <CardHeader><h2 className="font-semibold">{t("reseller.transfer.pending")}</h2></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-graphite">{t("reseller.transfer.pendingBody")}</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" loading={saving} onClick={onResend}>{t("reseller.transfer.resend")}</Button>
              <Button type="button" variant="ghost" loading={saving} onClick={onCancelPending}>{t("reseller.transfer.cancel")}</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader><h2 className="font-semibold">{t("reseller.transfer.formTitle")}</h2></CardHeader>
          <CardContent>
            <form onSubmit={onTransfer} className="space-y-3">
              <FloatingInput id="t-name" label={t("reseller.menus.field.name")} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              <FloatingInput id="t-owner" label={t("reseller.transfer.ownerName")} value={form.owner_name} onChange={(e) => setForm((f) => ({ ...f, owner_name: e.target.value }))} required />
              <FloatingInput id="t-phone" label={t("reseller.transfer.ownerPhone")} value={form.owner_phone} onChange={(e) => setForm((f) => ({ ...f, owner_phone: e.target.value }))} required />
              <FloatingInput id="t-email" type="email" label={t("reseller.transfer.ownerEmail")} value={form.owner_email} onChange={(e) => setForm((f) => ({ ...f, owner_email: e.target.value }))} />
              <p className="text-xs text-graphite">{t("reseller.transfer.hint")}</p>
              <Button type="submit" loading={saving} disabled={!form.owner_name.trim() || !PHONE_REGEX.test(form.owner_phone.trim())}>
                {t("reseller.transfer.submit")}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
