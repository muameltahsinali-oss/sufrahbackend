"use client";

import Link from "next/link";
import { Button } from "../../ui/Button";
import { Modal } from "../../ui/Modal";
import OrderDetailDrawer from "../OrderDetailDrawer";
import OrdersFilterBar from "./OrdersFilterBar";
import OrdersHeader from "./OrdersHeader";
import OrdersInboxSection from "./OrdersInboxSection";
import OrdersToolbar from "./OrdersToolbar";
import { useOrdersPage } from "./useOrdersPage";

export default function OrdersWorkspace({
  settingsHref = "/dashboard/menu/settings",
  qrHref = "/dashboard/menu/qr",
}) {
  const {
    t,
    locale,
    menuSettings,
    activeMenu,
    formatPrice,
    loading,
    error,
    busyId,
    highlightIds,
    filterId,
    setFilterId,
    searchQuery,
    setSearchQuery,
    filterCounts,
    inboxOrders,
    activeOrders,
    visibleOrders,
    hasVisibleOrders,
    emptyMessageKey,
    selectedOrder,
    setSelectedOrder,
    confirm,
    setConfirm,
    fetchOrders,
    requestStatusChange,
    setStatus,
    unlockAudio,
    showSoundBanner,
    hasOrders,
    showBlockingError,
    showInlineError,
    showInitialLoading,
  } = useOrdersPage();

  const menuPhone = activeMenu?.phone ?? "";
  const menuWhatsapp = activeMenu?.whatsapp ?? "";

  return (
    <div
      className="space-y-6"
      onClickCapture={() => {
        unlockAudio();
      }}
    >
      <OrdersHeader t={t} />

      <OrdersToolbar
        t={t}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        menuSettings={menuSettings}
        settingsHref={settingsHref}
      />

      {showSoundBanner ? (
        <button
          type="button"
          onClick={unlockAudio}
          className="w-full rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-start text-sm text-emerald-900 transition hover:bg-emerald-100"
        >
          {t("orders.soundBanner")}
        </button>
      ) : null}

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
        !hasVisibleOrders ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
            <p>{t(emptyMessageKey)}</p>
            {!hasOrders ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={qrHref}
                  className="inline-flex h-10 items-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
                >
                  {t("orders.empty.ctaQr")}
                </Link>
                <Link
                  href={settingsHref}
                  className="inline-flex h-10 items-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
                >
                  {t("orders.empty.ctaSettings")}
                </Link>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-6">
            {filterId === "all" && inboxOrders.length > 0 ? (
              <OrdersInboxSection
                title={t("orders.section.inbox")}
                orders={inboxOrders}
                menuSettings={menuSettings}
                menuPhone={menuPhone}
                menuWhatsapp={menuWhatsapp}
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
              menuPhone={menuPhone}
              menuWhatsapp={menuWhatsapp}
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
        menuPhone={menuPhone}
        menuWhatsapp={menuWhatsapp}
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
