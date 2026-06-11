"use client";

import { useCallback, useEffect, useState } from "react";
import { ayanAdminApi } from "../../../../features/admin/ayan.api";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { Button } from "../../../../components/ui/Button";
import { FloatingInput } from "../../../../components/ui/FloatingInput";

export default function AdminAyanSettingsPage() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({
    support_phone: "",
    support_whatsapp: "",
    support_email: "",
    support_hours_en: "",
    support_hours_ar: "",
    email_notify_to: "",
    ayan_system_prompt_extra: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await ayanAdminApi.getSettings();
      const data = res?.data ?? {};
      setDraft({
        support_phone: data.support_phone || "",
        support_whatsapp: data.support_whatsapp || "",
        support_email: data.support_email || "",
        support_hours_en: data.support_hours_en || "",
        support_hours_ar: data.support_hours_ar || "",
        email_notify_to: data.email_notify_to || "",
        ayan_system_prompt_extra: data.ayan_system_prompt_extra || "",
      });
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await ayanAdminApi.patchSettings(draft);
    } catch (e) {
      setError(e?.message || "Error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-graphite">{t("common.loading")}</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.ayan.settings.title")}</h1>
        <p className="mt-1 text-sm text-graphite">{t("admin.ayan.settings.subtitle")}</p>
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <form onSubmit={save} className="space-y-4">
        <FloatingInput
          label={t("admin.ayan.settings.phone")}
          value={draft.support_phone}
          onChange={(e) => setDraft((d) => ({ ...d, support_phone: e.target.value }))}
        />
        <FloatingInput
          label={t("admin.ayan.settings.whatsapp")}
          value={draft.support_whatsapp}
          onChange={(e) => setDraft((d) => ({ ...d, support_whatsapp: e.target.value }))}
        />
        <FloatingInput
          label={t("admin.ayan.settings.email")}
          value={draft.support_email}
          onChange={(e) => setDraft((d) => ({ ...d, support_email: e.target.value }))}
        />
        <FloatingInput
          label={t("admin.ayan.settings.notifyEmail")}
          value={draft.email_notify_to}
          onChange={(e) => setDraft((d) => ({ ...d, email_notify_to: e.target.value }))}
        />
        <FloatingInput
          label={t("admin.ayan.settings.hoursEn")}
          value={draft.support_hours_en}
          onChange={(e) => setDraft((d) => ({ ...d, support_hours_en: e.target.value }))}
        />
        <FloatingInput
          label={t("admin.ayan.settings.hoursAr")}
          value={draft.support_hours_ar}
          onChange={(e) => setDraft((d) => ({ ...d, support_hours_ar: e.target.value }))}
        />
        <div>
          <label className="mb-1 block text-xs font-medium text-graphite">
            {t("admin.ayan.settings.promptExtra")}
          </label>
          <textarea
            value={draft.ayan_system_prompt_extra}
            onChange={(e) => setDraft((d) => ({ ...d, ayan_system_prompt_extra: e.target.value }))}
            rows={5}
            className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm"
          />
        </div>
        <Button type="submit" disabled={saving}>
          {saving ? t("common.loading") : t("common.save")}
        </Button>
      </form>
    </div>
  );
}
