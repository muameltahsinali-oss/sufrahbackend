"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi } from "../../../../features/admin/admin.api";
import { Button } from "../../../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../../../components/ui/Card";
import { FloatingInput } from "../../../../components/ui/FloatingInput";
import { filterAssignablePlans } from "../../../../lib/admin/planPicker";

const PHONE_REGEX = /^\+[1-9][0-9]{7,14}$/;

function normalizePhone(value) {
  const cleaned = String(value || "").trim().replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("0")) {
    return `+964${cleaned.slice(1)}`;
  }
  if (cleaned.startsWith("964")) {
    return `+${cleaned}`;
  }
  return `+964${cleaned}`;
}

export default function CreateMallPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [plans, setPlans] = useState([]);

  const [form, setForm] = useState({
    name: "",
    owner_name: "",
    owner_email: "",
    owner_phone: "",
    plan_id: "",
  });

  useEffect(() => {
    adminApi.listPlans().then((res) => {
      const list = Array.isArray(res?.data) ? res.data : [];
      setPlans(list.filter((p) => p.is_active !== false && String(p.slug || "").toLowerCase().includes("mall")));
    }).catch(console.error);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (step < 4) {
      setStep((s) => s + 1);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const phoneRaw = form.owner_phone.trim();
      const normalizedPhone = phoneRaw ? normalizePhone(phoneRaw) : "";

      const payload = {
        name: form.name.trim(),
        owner_name: form.owner_name.trim(),
        owner_email: form.owner_email.trim(),
        owner_phone: normalizedPhone || null,
        plan_id: form.plan_id ? Number(form.plan_id) : null,
      };

      const res = await adminApi.createMall(payload);
      router.push(`/admin/malls/${res.data.id}`);
    } catch (err) {
      setError(err?.message || "Failed to create mall");
      setLoading(false);
    }
  }

  const isStepValid = () => {
    if (step === 1) return form.name.trim().length >= 2;
    if (step === 2) {
      const nameOk = form.owner_name.trim().length >= 2;
      const emailOk = form.owner_email.includes("@");
      const phoneRaw = form.owner_phone.trim();
      const phoneOk = !phoneRaw || PHONE_REGEX.test(normalizePhone(phoneRaw));
      return nameOk && emailOk && phoneOk;
    }
    if (step === 3) return true; // Plan is optional
    return true;
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">Create New Mall</h1>
        <p className="mt-1 text-sm text-graphite">Provision a new mall, assign an owner, and activate a subscription.</p>
      </div>

      <div className="flex items-center gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`flex h-2 flex-1 rounded-full ${
              step >= i ? "bg-ink" : "bg-black/10"
            }`}
          />
        ))}
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <h2 className="text-lg font-medium text-ink">
              {step === 1 && "Mall Information"}
              {step === 2 && "Owner Information"}
              {step === 3 && "Subscription Plan"}
              {step === 4 && "Review & Confirm"}
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            {step === 1 && (
              <div className="space-y-4">
                <FloatingInput
                  id="mall-name"
                  label="Mall Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  autoFocus
                />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <FloatingInput
                  id="owner-name"
                  label="Owner Full Name"
                  value={form.owner_name}
                  onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
                  autoFocus
                />
                <FloatingInput
                  id="owner-email"
                  type="email"
                  label="Owner Email Address"
                  value={form.owner_email}
                  onChange={(e) => setForm({ ...form, owner_email: e.target.value })}
                />
                <FloatingInput
                  id="owner-phone"
                  type="tel"
                  label="Owner Phone Number"
                  placeholder="+9647xxxxxxxxx"
                  value={form.owner_phone}
                  onChange={(e) => setForm({ ...form, owner_phone: e.target.value })}
                />
                {form.owner_phone.trim() && !PHONE_REGEX.test(normalizePhone(form.owner_phone)) && (
                  <p className="text-xs text-rose-600 font-medium">Please enter a valid phone number (e.g. +9647736600855 or 07736600855)</p>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <label className="block text-sm font-medium text-ink">Select a Plan (Optional)</label>
                <div className="grid gap-3">
                  <div
                    role="button"
                    className={`cursor-pointer rounded-xl border p-4 transition-all ${
                      !form.plan_id ? "border-ink bg-mist shadow-sm" : "border-black/10 hover:border-black/30"
                    }`}
                    onClick={() => setForm({ ...form, plan_id: "" })}
                  >
                    <p className="font-medium text-ink">No Plan (Manual Activation)</p>
                    <p className="text-xs text-graphite">Create the mall without an active subscription.</p>
                  </div>
                  {plans.map((p) => (
                    <div
                      key={p.id}
                      role="button"
                      className={`cursor-pointer rounded-xl border p-4 transition-all ${
                        Number(form.plan_id) === p.id ? "border-ink bg-mist shadow-sm" : "border-black/10 hover:border-black/30"
                      }`}
                      onClick={() => setForm({ ...form, plan_id: p.id })}
                    >
                      <p className="font-medium text-ink">{p.name} ({p.interval})</p>
                      <p className="text-xs text-graphite">${p.price} / {p.interval}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4 rounded-xl border border-black/10 bg-paper p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="block text-xs text-graphite">Mall Name</span>
                    <span className="font-medium text-ink">{form.name}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-graphite">Owner Name</span>
                    <span className="font-medium text-ink">{form.owner_name}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-graphite">Owner Email</span>
                    <span className="font-medium text-ink">{form.owner_email}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-graphite">Plan</span>
                    <span className="font-medium text-ink">
                      {form.plan_id ? plans.find((p) => p.id === Number(form.plan_id))?.name : "None"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between pt-4">
              <Button
                type="button"
                variant="secondary"
                disabled={step === 1 || loading}
                onClick={() => setStep((s) => s - 1)}
              >
                Back
              </Button>
              <Button type="submit" loading={loading} disabled={!isStepValid()}>
                {step === 4 ? "Create Mall" : "Continue"}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
