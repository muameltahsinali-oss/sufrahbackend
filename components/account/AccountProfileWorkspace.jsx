"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { menuApi } from "../../features/menu/menu.api";
import { setAuthUser } from "../../lib/authSession";
import { useI18n } from "../../lib/i18n/useI18n";
import { subscriptionPatchFromApiUser } from "../../lib/permissions";
import { useUserPlanStore } from "../../store/userPlanStore";
import { Button } from "../ui/Button";
import { Card, CardContent, CardHeader } from "../ui/Card";
import { FloatingInput } from "../ui/FloatingInput";
import { Skeleton } from "../ui/Skeleton";
import { useToastStore } from "../ui/toastStore";

function roleLabelKey(role) {
  const normalized = String(role || "").toLowerCase();
  if (normalized === "cashier") return "dash.role.cashier";
  if (normalized === "mall_owner") return "dash.role.mallOwner";
  return "dash.role.owner";
}

export default function AccountProfileWorkspace() {
  const { t } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const setFromApiUser = useUserPlanStore((s) => s.setFromApiUser);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [draft, setDraft] = useState({ name: "", email: "" });

  const snapshot = useMemo(
    () => ({
      name: String(user?.name || "").trim(),
      email: String(user?.email || "").trim(),
    }),
    [user],
  );

  const hasChanges = useMemo(
    () => draft.name.trim() !== snapshot.name || draft.email.trim() !== snapshot.email,
    [draft.email, draft.name, snapshot.email, snapshot.name],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await menuApi.getMe();
      const apiUser = res?.data?.user;
      if (!apiUser) throw new Error(t("account.profile.loadError"));
      setUser(apiUser);
      setDraft({
        name: String(apiUser.name || "").trim(),
        email: String(apiUser.email || "").trim(),
      });
    } catch (e) {
      setError(e?.message || t("account.profile.loadError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave(e) {
    e.preventDefault();
    if (saving || !hasChanges) return;
    setSaving(true);
    setError("");
    try {
      const res = await menuApi.updateMe({
        name: draft.name.trim(),
        email: draft.email.trim() || null,
      });
      const apiUser = res?.data?.user;
      if (!apiUser) throw new Error(t("account.profile.saveError"));
      const merged = { ...apiUser, ...subscriptionPatchFromApiUser(apiUser) };
      setUser(merged);
      setDraft({
        name: String(merged.name || "").trim(),
        email: String(merged.email || "").trim(),
      });
      setAuthUser(merged);
      setFromApiUser(merged);
      pushToast({ title: t("account.profile.saved"), variant: "success" });
    } catch (err) {
      const message = err?.message || t("account.profile.saveError");
      setError(message);
      pushToast({ title: t("account.profile.saveError"), message, variant: "danger" });
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setDraft({ ...snapshot });
    setError("");
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{t("account.profile.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("account.profile.subtitle")}</p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-ink">{t("account.profile.title")}</h2>
        </CardHeader>
        <CardContent className="space-y-5">
          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
          ) : null}

          <form className="space-y-4" onSubmit={handleSave}>
            <FloatingInput
              id="account-profile-name"
              label={t("account.profile.name")}
              value={draft.name}
              onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
              autoComplete="name"
              required
            />
            <FloatingInput
              id="account-profile-email"
              type="email"
              label={t("account.profile.email")}
              value={draft.email}
              onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
              autoComplete="email"
            />
            <FloatingInput
              id="account-profile-phone"
              label={t("account.profile.phone")}
              value={user?.phone || ""}
              readOnly
              disabled
              className="opacity-90"
            />
            <p className="text-xs text-graphite">{t("account.profile.phoneReadonly")}</p>

            <div className="rounded-xl border border-black/6 bg-mist/40 px-4 py-3 text-sm">
              <span className="text-graphite">{t("account.profile.role")}: </span>
              <span className="font-semibold text-ink">{t(roleLabelKey(user?.role))}</span>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button type="submit" disabled={saving || !hasChanges || draft.name.trim().length < 2}>
                {saving ? t("account.profile.saving") : t("account.profile.save")}
              </Button>
              <Button type="button" variant="ghost" disabled={saving || !hasChanges} onClick={handleReset}>
                {t("account.profile.cancel")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
