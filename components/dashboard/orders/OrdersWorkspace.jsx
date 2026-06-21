"use client";

import { Button } from "../../ui/Button";
import { Modal } from "../../ui/Modal";
import OrderDetailDrawer from "../OrderDetailDrawer";
import OrdersFilterBar from "./OrdersFilterBar";
import OrdersHeader from "./OrdersHeader";
import OrdersInboxSection from "./OrdersInboxSection";
import { useOrdersPage } from "./useOrdersPage";

export default function OrdersWorkspace({ settingsHref = "/dashboard/menu/settings" }) {
  const {
    t,
    locale,
    menuSettings,
    formatPrice,
    loading,
    error,
    busyId,
    highlightIds,
    filterId,
    setFilterId,
    filterCounts,
    inboxOrders,
    activeOrders,
    visibleOrders,
    selectedOrder,
    setSelectedOrder,
    confirm,
    setConfirm,
    fetchOrders,
    requestStatusChange,
    setStatus,
    unlockAudio,
    hasOrders,
    showBlockingError,
    showInlineError,
    showInitialLoading,
  } = useOrdersPage();

  return (
    <div
      className="space-y-6"
      onClickCapture={() => {
        unlockAudio();
      }}
    >
      <OrdersHeader
        t={t}
        loading={loading}
        hasOrders={hasOrders}
        onRefresh={() => fetchOrders()}
        settingsHref={settingsHref}
      />

      <OrdersFilterBar filterId={filterId} onFilterChange={setFilterId} counts={filterCounts} t={t} />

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

      {!showBlockingError && !showInitialLoading ? (
        visibleOrders.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
            {t("orders.emptyFilter")}
          </div>
        ) : (
          <div className="space-y-6">
            {filterId === "all" && inboxOrders.length > 0 ? (
              <OrdersInboxSection
                title={t("orders.section.inbox")}
                orders={inboxOrders}
                menuSettings={menuSettings}
                t={t}
                locale={locale}
                formatPrice={formatPrice}
                highlightIds={highlightIds}
                busyId={busyId}
                onDetails={setSelectedOrder}
                onAction={requestStatusChange}
                compact
              />
            ) : null}

            <OrdersInboxSection
              title={filterId === "all" ? t("orders.section.active") : t(`orders.filter.${filterId}`)}
              orders={activeOrders}
              menuSettings={menuSettings}
              t={t}
              locale={locale}
              formatPrice={formatPrice}
              highlightIds={highlightIds}
              busyId={busyId}
              onDetails={setSelectedOrder}
              onAction={requestStatusChange}
            />
          </div>
        )
      ) : null}

      <OrderDetailDrawer
        open={selectedOrder != null}
        order={selectedOrder}
        menuSettings={menuSettings}
        currency={menuSettings.currency}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={requestStatusChange}
        busyId={busyId}
      />

      <Modal
        open={confirm != null}
        title={confirm?.nextStatus === "completed" ? t("orders.confirm.doneTitle") : t("orders.confirm.cancelTitle")}
        description={
          confirm?.nextStatus === "completed" ? t("orders.confirm.doneDesc") : t("orders.confirm.cancelDesc")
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
            {confirm?.nextStatus === "completed" ? t("orders.confirm.yesDone") : t("orders.confirm.yesCancel")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
