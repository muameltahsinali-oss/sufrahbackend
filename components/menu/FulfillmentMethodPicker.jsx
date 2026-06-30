"use client";

import { cn } from "../ui/cn";
import { useI18n } from "../../lib/i18n/useI18n";
import {
  FULFILLMENT_I18N_KEYS,
  apiTypeToFulfillmentMethod,
  fulfillmentMethodToApiType,
} from "../../lib/menu/fulfillmentOptions";

const METHOD_ICONS = {
  counter_pickup: "🏪",
  delivery: "🚗",
  table_service: "🍽️",
};

/**
 * Guest-facing fulfillment method cards (checkout).
 */
export default function FulfillmentMethodPicker({
  methods = [],
  value,
  onChange,
  theme,
  showTitle = true,
  className = "",
}) {
  const { t } = useI18n();

  if (!methods || methods.length <= 1) return null;

  const activeMethod = apiTypeToFulfillmentMethod(value);

  return (
    <div className={cn("space-y-3", className)}>
      {showTitle ? (
        <h3
          className="text-sm font-bold"
          style={theme ? { color: theme.text } : undefined}
        >
          {t("checkout.fulfillmentTitle")}
        </h3>
      ) : null}

      <div className="grid gap-2 sm:grid-cols-2">
        {methods.map((methodId) => {
          const keys = FULFILLMENT_I18N_KEYS[methodId];
          const active = activeMethod === methodId;
          return (
            <button
              key={methodId}
              type="button"
              onClick={() => onChange?.(fulfillmentMethodToApiType(methodId))}
              className={cn(
                "flex items-start gap-3 rounded-2xl border p-3 text-start transition active:scale-[0.98]",
                active ? "ring-2 ring-offset-1" : "",
              )}
              style={
                theme
                  ? {
                      backgroundColor: active ? theme.primarySoft : theme.surface,
                      borderColor: active ? theme.primary : theme.border,
                      color: theme.text,
                      "--tw-ring-color": theme.primary,
                    }
                  : undefined
              }
            >
              <span className="text-xl leading-none" aria-hidden>
                {METHOD_ICONS[methodId] || "📦"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{t(keys.title)}</span>
                <span
                  className="mt-0.5 block text-[11px] font-medium leading-relaxed"
                  style={theme ? { color: theme.textMuted } : undefined}
                >
                  {t(keys.subtitle)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
