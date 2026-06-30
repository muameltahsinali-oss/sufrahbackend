"use client";

import { useMemo } from "react";
import { Switch } from "../ui/Switch";
import { useI18n } from "../../lib/i18n/useI18n";
import {
  FULFILLMENT_I18N_KEYS,
  FULFILLMENT_METHOD_IDS,
  normalizeFulfillmentMethods,
} from "../../lib/menu/fulfillmentOptions";
import { isDeliveryEnabled, normalizeDeliverySettings } from "../../lib/menu/deliveryZones";

function MethodToggle({ id, title, subtitle, checked, onChange, hint }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
      <label className="flex cursor-pointer items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-zinc-900">{title}</div>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600">{subtitle}</p>
          {hint ? <p className="mt-2 text-[11px] font-medium text-amber-700">{hint}</p> : null}
        </div>
        <Switch checked={checked} onChange={onChange} label={title} />
      </label>
    </div>
  );
}

/**
 * Merchant settings for guest fulfillment methods (pickup / delivery / table).
 */
export default function FulfillmentMethodsPanel({
  fulfillmentMethods,
  deliverySettings,
  onFulfillmentChange,
  onDeliveryChange,
}) {
  const { t } = useI18n();
  const delivery = useMemo(() => normalizeDeliverySettings(deliverySettings), [deliverySettings]);
  const methods = useMemo(
    () => normalizeFulfillmentMethods(fulfillmentMethods, { deliveryEnabled: delivery.enabled }),
    [fulfillmentMethods, delivery.enabled],
  );

  const deliveryReady = isDeliveryEnabled({ delivery });

  function patchMethods(patch) {
    onFulfillmentChange(normalizeFulfillmentMethods({ ...methods, ...patch }, { deliveryEnabled: delivery.enabled }));
  }

  function setDeliveryEnabled(enabled) {
    const nextDelivery = normalizeDeliverySettings({ ...delivery, enabled });
    onDeliveryChange(nextDelivery);
    patchMethods({ delivery: enabled });
  }

  const previewMethods = FULFILLMENT_METHOD_IDS.filter((id) => {
    if (id === "counter_pickup") return methods.counter_pickup;
    if (id === "delivery") return methods.delivery && deliveryReady;
    if (id === "table_service") return methods.table_service;
    return false;
  });

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
          {t("fulfillment.sectionTitle")}
        </h2>
        <p className="mt-1 text-sm text-zinc-600">{t("fulfillment.sectionSubtitle")}</p>
      </div>

      <div className="space-y-3">
        <MethodToggle
          id="counter_pickup"
          title={t(FULFILLMENT_I18N_KEYS.counter_pickup.title)}
          subtitle={t(FULFILLMENT_I18N_KEYS.counter_pickup.subtitle)}
          checked={methods.counter_pickup}
          onChange={(checked) => patchMethods({ counter_pickup: checked })}
        />

        <MethodToggle
          id="delivery"
          title={t(FULFILLMENT_I18N_KEYS.delivery.title)}
          subtitle={t(FULFILLMENT_I18N_KEYS.delivery.subtitle)}
          checked={methods.delivery}
          onChange={(checked) => setDeliveryEnabled(checked)}
          hint={
            methods.delivery && !deliveryReady ? t("fulfillment.delivery.requiresZones") : null
          }
        />

        <MethodToggle
          id="table_service"
          title={t(FULFILLMENT_I18N_KEYS.table.title)}
          subtitle={t(FULFILLMENT_I18N_KEYS.table.subtitle)}
          checked={methods.table_service}
          onChange={(checked) => patchMethods({ table_service: checked })}
        />
      </div>

      {previewMethods.length === 0 ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {t("fulfillment.noneEnabled")}
        </p>
      ) : (
        <div className="rounded-xl border border-zinc-100 bg-zinc-50 px-4 py-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            {t("fulfillment.guestPreview")}
          </p>
          <div className="flex flex-wrap gap-2">
            {previewMethods.map((id) => (
              <span
                key={id}
                className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-bold text-zinc-800"
              >
                {t(FULFILLMENT_I18N_KEYS[id].orderLabel)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
