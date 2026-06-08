"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMenuContext } from "../../../store/menuContext";
import { useToastStore } from "../../../components/ui/toastStore";
import { cn } from "../../../components/ui/cn";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { menuApi } from "../../../features/menu/menu.api";
import OrderDetailDrawer from "../../../components/dashboard/OrderDetailDrawer";
import RealtimeStatusIndicator from "../../../components/dashboard/RealtimeStatusIndicator";
import { FILTER_TABS, orderMatchesFilter, canTransition } from "../../../lib/orderWorkflow";
import { useI18n } from "../../../lib/i18n/useI18n";
import { formatMenuCurrency } from "../../../lib/currencyFormat";
import { normalizeMenuSettings } from "../../../lib/menuSettings";
import { createOrdersRealtime } from "../../../lib/realtime";
import { isAuthenticated } from "../../../lib/auth";

const STATUS_RANK = { submitted: 0, payment_pending: 1, paid: 2, preparing: 3, ready: 4, completed: 5, cancelled: 6 };

function StatusPill({ status, label }) {
  const s = String(status || "").toLowerCase();
  const styles = {
    submitted: "bg-zinc-100 text-zinc-700",
    payment_pending: "bg-amber-50 text-amber-700 border-amber-100",
    paid: "bg-blue-50 text-blue-700 border-blue-100",
    preparing: "bg-orange-50 text-orange-800 border-orange-100",
    ready: "bg-emerald-50 text-emerald-800 border-emerald-100",
    completed: "bg-green-50 text-green-700 border-green-100",
    cancelled: "bg-red-50 text-red-800 border-red-100",
  };
  const cls = styles[s] || "bg-zinc-100 text-zinc-700";
  return (
    <span className={`inline-flex items-center rounded-md border border-transparent px-2 py-0.5 text-xs font-semibold ${cls}`}>
      {label}
    </span>
  );
}

function playOrderBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.frequency.value = 880;
    g.gain.value = 0.07;
    o.start();
    window.setTimeout(() => {
      try {
        o.stop();
        ctx.close();
      } catch {
        /* ignore */
      }
    }, 140);
  } catch {
    /* autoplay / missing API */
  }
}

export default function TenantOrdersPage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const pushToast = useToastStore((s) => s.push);
  const hydrated = useMenuContext((s) => s.hydrated);
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const hydrate = useMenuContext((s) => s.hydrate);

  const currency = useMemo(
    () =>
      normalizeMenuSettings(
        activeMenu?.settings && typeof activeMenu.settings === "object" ? activeMenu.settings : {},
      ).currency,
    [activeMenu?.settings],
  );

  const formatPrice = useCallback(
    (value) => formatMenuCurrency(value, currency, locale === "ar" ? "ar" : "en"),
    [currency, locale],
  );

  function statusLabelLoc(status) {
    const s = String(status || "").toLowerCase();
    const map = {
      submitted: "جديد",
      payment_pending: "بانتظار الدفع",
      paid: "تم الدفع",
      preparing: "قيد التحضير",
      ready: "جاهز",
      completed: "مكتمل",
      cancelled: "ملغي",
    };
    return map[s] || s;
  }

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated && !activeMenu) router.replace("/tenant-dashboard");
  }, [hydrated, activeMenu, router]);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [highlightIds, setHighlightIds] = useState(() => new Set());
  const [filterId, setFilterId] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const audioUnlocked = useRef(false);
  const realtimeRef = useRef(null);

  const fetchOrders = useCallback(
    async () => {
      if (!isAuthenticated()) return;
      setError("");
      setLoading(true);
      try {
        const mid = activeMenu?.id;
        if (!mid) throw new Error(t("common.selectMenuFirst"));
        const next = await realtimeRef.current?.refetch?.();
        if (next) {
          setOrders(next);
          return;
        }
        const json = await menuApi.getOrders(mid);
        setOrders(json?.data ?? []);
      } catch (e) {
        setError(e?.message || t("orders.err.load"));
      } finally {
        setLoading(false);
      }
    },
    [activeMenu?.id, t],
  );

  useEffect(() => {
    if (!isAuthenticated()) return;
    const mid = activeMenu?.id;
    if (!mid) return;

    setLoading(true);
    setError("");
    realtimeRef.current?.stop?.();
    realtimeRef.current = createOrdersRealtime({
      menuId: mid,
      onOrders: (nextOrders) => {
        setOrders(nextOrders);
        setLoading(false);
        setError("");
      },
      onNewOrders: (newOrders) => {
        if (!newOrders.length) return;
        if (audioUnlocked.current) playOrderBeep();
        const latest = newOrders[0];
        pushToast({
          title: t("orders.newToast"),
          message: `${latest?.customer_name || t("orders.customerFallback")} · #${latest?.id}`,
          variant: "success",
          timeoutMs: 2200,
        });
        setHighlightIds((prev) => {
          const next = new Set(prev);
          for (const order of newOrders) next.add(order.id);
          return next;
        });
        window.setTimeout(() => {
          setHighlightIds((prev) => {
            const next = new Set(prev);
            for (const order of newOrders) next.delete(order.id);
            return next;
          });
        }, 5000);
      },
      onError: (e) => {
        setLoading(false);
        setError((prev) => prev || e?.message || t("orders.err.load"));
      },
    });

    return () => {
      realtimeRef.current?.stop?.();
      realtimeRef.current = null;
    };
  }, [activeMenu?.id, pushToast, t]);

  useEffect(() => {
    setSelectedOrder((cur) => {
      if (!cur?.id) return cur;
      const fresh = orders.find((o) => o.id === cur.id);
      return fresh ?? cur;
    });
  }, [orders]);

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => {
      const sa = String(a.status || "").toLowerCase();
      const sb = String(b.status || "").toLowerCase();
      const ra = STATUS_RANK[sa] ?? 99;
      const rb = STATUS_RANK[sb] ?? 99;
      if (ra !== rb) return ra - rb;
      return Number(b.id) - Number(a.id);
    });
  }, [orders]);

  const visibleOrders = useMemo(() => {
    return sortedOrders.filter((o) => orderMatchesFilter(o.status, filterId));
  }, [sortedOrders, filterId]);

  const hasOrders = orders.length > 0;
  const showBlockingError = Boolean(error) && !hasOrders;
  const showInlineError = Boolean(error) && hasOrders;
  const showInitialLoading = loading && !hasOrders && !error;

  async function setStatus(orderId, nextStatus) {
    setError("");
    const prev = orders;
    setBusyId(orderId);

    setOrders((cur) => cur.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));

    try {
      const mid = activeMenu?.id;
      if (!mid) throw new Error(t("common.selectMenuFirst"));
      await menuApi.updateOrderStatus(mid, orderId, { status: nextStatus });
    } catch (e) {
      setOrders(prev);
      setError(e?.message || t("orders.err.status"));
    } finally {
      setBusyId(null);
      setConfirm(null);
    }
  }

  function requestStatusChange(orderId, nextStatus) {
    const st = String(nextStatus || "").toLowerCase();
    if (st === "completed" || st === "cancelled") {
      const order = orders.find((o) => o.id === orderId);
      setConfirm({ orderId, nextStatus: st, order });
      return;
    }
    void setStatus(orderId, nextStatus);
  }

  function unlockAudio() {
    audioUnlocked.current = true;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        ctx.resume().catch(() => {});
        ctx.close().catch(() => {});
      }
    } catch {
      /* ignore */
    }
  }

  return (
    <div
      className="space-y-6"
      onClickCapture={() => {
        if (!audioUnlocked.current) unlockAudio();
      }}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0" />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold tracking-tight text-zinc-900">{t("orders.title")}</h1>
          <p className="text-sm text-zinc-600">{t("orders.subtitle")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <RealtimeStatusIndicator />
          <Button type="button" variant="secondary" size="sm" onClick={() => fetchOrders()} disabled={loading && !hasOrders}>
            {t("common.refresh")}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterId(tab.id)}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm font-medium transition",
              filterId === tab.id
                ? "bg-zinc-900 text-white"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200",
            )}
          >
            {t(`orders.filter.${tab.id}`)}
          </button>
        ))}
      </div>

      {showInlineError ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <Button type="button" variant="secondary" size="sm" onClick={() => fetchOrders()} disabled={loading}>
            {t("site.error.retry")}
          </Button>
        </div>
      ) : null}

      {showBlockingError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm text-red-700">{error}</p>
          <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={() => fetchOrders()} disabled={loading}>
            {t("site.error.retry")}
          </Button>
        </div>
      ) : null}

      {showInitialLoading ? (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
          {t("orders.loading")}
        </div>
      ) : null}

      {!showBlockingError ? (
        showInitialLoading ? null : visibleOrders.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
            {t("orders.emptyFilter")}
          </div>
        ) : (
        <div className="space-y-3">
          {visibleOrders.map((order) => {
            const st = String(order.status || "").toLowerCase();
            const busy = busyId === order.id;
            return (
              <div
                key={order.id}
                className={cn(
                  "rounded-xl border border-zinc-200 bg-white p-4 sm:p-5",
                  highlightIds.has(order.id) ? "ring-2 border-emerald-200 ring-emerald-500/30" : null,
                )}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="truncate text-sm font-semibold text-zinc-900">{order.customer_name}</div>
                      <StatusPill status={order.status} label={statusLabelLoc(order.status)} />
                      <span className="text-xs text-zinc-500">#{order.id}</span>
                    </div>
                    <div className="text-xs text-zinc-600">
                      {order.phone} · {order.address}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedOrder(order)}>
                      {t("common.details")}
                    </Button>
                    {canTransition(st, "payment_pending") ? (
                      <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => requestStatusChange(order.id, "payment_pending")}>
                        قيد الدفع
                      </Button>
                    ) : null}
                    {canTransition(st, "paid") ? (
                      <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => requestStatusChange(order.id, "paid")}>
                        تم الدفع
                      </Button>
                    ) : null}
                    {canTransition(st, "preparing") ? (
                      <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => requestStatusChange(order.id, "preparing")}>
                        قيد التحضير
                      </Button>
                    ) : null}
                    {canTransition(st, "ready") ? (
                      <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={() => requestStatusChange(order.id, "ready")}>
                        جاهز
                      </Button>
                    ) : null}
                    {canTransition(st, "completed") ? (
                      <Button type="button" size="sm" disabled={busy} onClick={() => requestStatusChange(order.id, "completed")}>
                        مكتمل
                      </Button>
                    ) : null}
                    {canTransition(st, "cancelled") ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-red-700"
                        disabled={busy}
                        onClick={() => requestStatusChange(order.id, "cancelled")}
                      >
                        إلغاء
                      </Button>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3">
                    <div className="text-xs font-semibold text-zinc-700">{t("common.items")}</div>
                    <div className="mt-2 space-y-2">
                      {(order.items ?? []).length === 0 ? (
                        <div className="text-sm text-zinc-600">{t("common.noItems")}</div>
                      ) : (
                        (order.items ?? []).map((it) => (
                          <div key={it.id} className="flex items-start justify-between gap-3 text-sm">
                            <div className="min-w-0">
                              <div className="truncate font-medium text-zinc-900">
                                {it.name} <span className="font-normal text-zinc-500">× {it.quantity}</span>
                              </div>
                              <div className="text-xs text-zinc-600">{formatPrice(it.price)}</div>
                            </div>
                            <div className="shrink-0 font-semibold text-zinc-900">{formatPrice(it.line_total)}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3">
                    <div className="text-xs font-semibold text-zinc-700">{t("common.total")}</div>
                    <div className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">{formatPrice(order.total)}</div>
                    <div className="mt-1 text-xs text-zinc-500">
                      {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )
      ) : null}

      <OrderDetailDrawer
        open={selectedOrder != null}
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={requestStatusChange}
        busyId={busyId}
      />

      <Modal
        open={confirm != null}
        title={confirm?.nextStatus === "completed" ? "إنهاء الطلب؟" : t("orders.confirm.cancelTitle")}
        description={
          confirm?.nextStatus === "completed"
            ? "هل أنت متأكد من تغيير حالة الطلب إلى مكتمل؟"
            : t("orders.confirm.cancelDesc")
        }
        onClose={() => setConfirm(null)}
      >
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={() => setConfirm(null)}>
            {t("common.back")}
          </Button>
          <Button
            type="button"
            variant={confirm?.nextStatus === "cancelled" ? "danger" : "primary"}
            onClick={() => {
              if (!confirm) return;
              void setStatus(confirm.orderId, confirm.nextStatus);
            }}
          >
            {confirm?.nextStatus === "completed" ? "تأكيد الاكتمال" : t("orders.confirm.yesCancel")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
