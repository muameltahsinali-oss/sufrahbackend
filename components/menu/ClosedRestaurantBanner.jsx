"use client";

import { useI18n } from "../../lib/i18n/useI18n";
import { manualAcceptingOrders } from "../../lib/menuOperatingStatus";

export default function ClosedRestaurantBanner({ menu, orderingEnabled }) {
  const { t } = useI18n();
  if (orderingEnabled) return null;

  const manuallyClosed = !manualAcceptingOrders(menu);

  return (
    <div className="sticky top-0 z-40 border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-900">
      {manuallyClosed ? t("restaurant.open.customerClosedManual") : t("restaurant.open.customerClosedSchedule")}
    </div>
  );
}
