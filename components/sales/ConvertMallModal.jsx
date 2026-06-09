import { useEffect, useState } from "react";
import { salesApi } from "./../../features/sales/sales.api";
import { Button } from "./../ui/Button";
import { FloatingInput } from "./../ui/FloatingInput";

export function ConvertMallModal({ lead, onClose, onSuccess, convertFn }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [plans, setPlans] = useState([]);
  const [planId, setPlanId] = useState("");

  useEffect(() => {
    salesApi.listPlans().then((res) => {
      const list = res?.data ?? [];
      const active = list.filter((p) => p.is_active !== false);
      const mallPlans = active.filter((p) => String(p?.slug || "").toLowerCase().includes("mall"));
      setPlans(mallPlans.length > 0 ? mallPlans : active);
    }).catch(console.error);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const runner = convertFn || ((id, body) => salesApi.convertLead(id, body));
      await runner(lead.id, {
        plan_id: planId ? Number(planId) : null,
        activate_subscription: Boolean(planId),
        owner_name: lead.contact_name || lead.restaurant_name || undefined,
        owner_phone: lead.phone || undefined,
      });
      onSuccess();
    } catch (err) {
      setError(err?.message || "Failed to convert mall lead");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-xl font-semibold text-ink">Convert Mall Lead</h2>
        <p className="mt-1 text-sm text-graphite">
          You are converting <span className="font-medium text-ink">{lead.restaurant_name}</span> into a live Mall.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-ink">Subscription Plan</label>
            <div className="grid gap-2">
              <div
                role="button"
                className={`cursor-pointer rounded-xl border p-3 transition-all ${
                  !planId ? "border-ink bg-mist shadow-sm" : "border-black/10 hover:border-black/30"
                }`}
                onClick={() => setPlanId("")}
              >
                <p className="font-medium text-ink">Manual Activation</p>
                <p className="text-xs text-graphite">No active plan right now.</p>
              </div>
              {plans.map((p) => (
                <div
                  key={p.id}
                  role="button"
                  className={`cursor-pointer rounded-xl border p-3 transition-all ${
                    Number(planId) === p.id ? "border-ink bg-mist shadow-sm" : "border-black/10 hover:border-black/30"
                  }`}
                  onClick={() => setPlanId(p.id)}
                >
                  <p className="font-medium text-ink">{p.name} ({p.interval})</p>
                  <p className="text-xs text-graphite">${p.price} / {p.interval}</p>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-900">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-black/10">
            <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Convert to Mall
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
