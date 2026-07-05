"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { resellerApi } from "../../../../features/reseller/reseller.api";
import { useI18n } from "../../../../lib/i18n/useI18n";
import { Button } from "../../../../components/ui/Button";
import { FloatingInput } from "../../../../components/ui/FloatingInput";

const STEPS = ["basics", "branding", "template", "review"];

export default function ResellerWizardPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    restaurant_category: "",
    restaurant_city: "",
    template: "fast-food-modern",
    mode: "online",
    settings: { primaryColor: "#FF7A00" },
  });

  async function onSave() {
    setSaving(true);
    try {
      const res = await resellerApi.wizardCreateMenu(form);
      const id = res?.data?.id;
      if (id) router.push(`/reseller/menus/${id}/workspace`);
    } finally {
      setSaving(false);
    }
  }

  const current = STEPS[step];

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-xl font-semibold text-ink">{t("reseller.wizard.title")}</h1>
      <div className="flex gap-2 text-xs font-semibold uppercase text-graphite">
        {STEPS.map((s, i) => (
          <span key={s} className={i === step ? "text-ink" : ""}>{t(`reseller.wizard.step.${s}`)}</span>
        ))}
      </div>

      {current === "basics" ? (
        <div className="space-y-3">
          <FloatingInput id="wiz-name" label={t("reseller.menus.field.name")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <FloatingInput id="wiz-cat" label={t("reseller.wizard.category")} value={form.restaurant_category} onChange={(e) => setForm({ ...form, restaurant_category: e.target.value })} />
          <FloatingInput id="wiz-city" label={t("reseller.wizard.city")} value={form.restaurant_city} onChange={(e) => setForm({ ...form, restaurant_city: e.target.value })} />
        </div>
      ) : null}

      {current === "branding" ? (
        <FloatingInput id="wiz-color" label={t("reseller.wizard.primaryColor")} value={form.settings.primaryColor} onChange={(e) => setForm({ ...form, settings: { ...form.settings, primaryColor: e.target.value } })} />
      ) : null}

      {current === "template" ? (
        <select className="h-12 w-full rounded-xl border border-black/10 px-3 text-sm" value={form.template} onChange={(e) => setForm({ ...form, template: e.target.value })}>
          <option value="fast-food-modern">fast-food-modern</option>
          <option value="cafe-warm">cafe-warm</option>
          <option value="luxury-pizza">luxury-pizza</option>
        </select>
      ) : null}

      {current === "review" ? (
        <div className="rounded-xl border border-black/10 bg-mist/30 p-3 text-sm">
          <p><strong>{form.name}</strong></p>
          <p className="text-graphite">{form.restaurant_category} · {form.restaurant_city}</p>
          <p className="text-graphite">{form.template} · {form.mode}</p>
        </div>
      ) : null}

      <div className="flex gap-2">
        {step > 0 ? <Button type="button" variant="secondary" onClick={() => setStep((s) => s - 1)}>{t("common.back")}</Button> : null}
        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={() => setStep((s) => s + 1)} disabled={!form.name.trim()}>{t("common.next")}</Button>
        ) : (
          <Button type="button" onClick={onSave} loading={saving}>{t("reseller.wizard.saveDraft")}</Button>
        )}
      </div>
    </div>
  );
}
