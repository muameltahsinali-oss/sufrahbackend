export function isDeliveryFulfillment(fulfillmentType) {
  return String(fulfillmentType || "").toLowerCase() === "delivery";
}

export function fulfillmentLabel(fulfillmentType, t) {
  const type = String(fulfillmentType || "").toLowerCase();
  if (type === "delivery") return t("checkout.delivery");
  if (type === "table_delivery") return t("checkout.table");
  if (type === "dine_in") return t("checkout.dineIn") || t("checkout.table");
  if (type === "takeaway") return t("checkout.pickup");
  return t("checkout.pickup");
}

export function formatOrderTimestamp(value, locale) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString(locale === "ar" ? "ar-IQ" : "en-US", {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return String(value);
  }
}

export function summarizeItems(items, maxLines = 3) {
  const list = Array.isArray(items) ? items : [];
  if (!list.length) return { lines: [], extra: 0 };
  const visible = list.slice(0, maxLines);
  const extra = Math.max(0, list.length - maxLines);
  return {
    lines: visible.map((it) => ({
      id: it.id,
      text: `${it.name} × ${it.quantity}`,
    })),
    extra,
  };
}
